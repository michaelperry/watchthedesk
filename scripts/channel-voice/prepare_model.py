"""Expose Kokoro's actual phoneme clock alongside the audio in one inference."""
import onnx
from onnx import TensorProto, helper

model = onnx.load('model_quantized.onnx')
graph = model.graph
nodes = {node.name: node for node in graph.node}
# The pinned export already predicts phoneme lengths at 40 Hz. Let the
# synthesizer itself set a conversational tempo for a ten-second turn.
# Keep the range small. Never speed up the finished waveform or cut a word.
pace = nodes['/encoder/Div']
assert pace.input[1] == 'speed'
index = list(graph.node).index(pace)
graph.initializer.extend([
    helper.make_tensor('turn_frames', TensorProto.FLOAT, [1], [375]),
    helper.make_tensor('fastest', TensorProto.FLOAT, [1], [1.14]),
])
timing = [
    helper.make_node('ReduceSum', [pace.input[0]], ['length_frames'], keepdims=0),
    helper.make_node('Div', ['length_frames', 'turn_frames'], ['target_tempo']),
    helper.make_node('Max', ['target_tempo', 'speed'], ['tempo_floor']),
    helper.make_node('Min', ['tempo_floor', 'fastest'], ['tempo']),
]
pace.input[1] = 'tempo'
for i, node in enumerate(timing):
    graph.node.insert(index+i, node)
durations = nodes['/encoder/Gather'].output[0]
assert nodes['/encoder/CumSum'].input[0] == durations
graph.output.append(helper.make_tensor_value_info(durations, TensorProto.INT64, ['phones']))
onnx.save(model, 'voice.onnx')
