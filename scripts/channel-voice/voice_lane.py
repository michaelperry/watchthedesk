"""Share the one model. A listener can take over or interrupt speculative work."""
from concurrent.futures import ThreadPoolExecutor
from threading import Lock


class VoiceLane:
    def __init__(self, render, synthesize, options):
        self.render, self.synthesize, self.options = render, synthesize, options
        self.pool = ThreadPoolExecutor(max_workers=1, thread_name_prefix='voice')
        self.lock = Lock()
        self.foreground = 0
        self.background = None

    def _finished(self, job):
        with self.lock:
            self.foreground -= 1

    def submit(self, who, text):
        with self.lock:
            task = self.background
            if task and task[0] == (who, text) and not task[1].terminate:
                # A click on the exact speaker and line upgrades the existing
                # render to a foreground job. It can no longer be interrupted.
                job = task[2]
                self.background = None
            else:
                if task:
                    task[1].terminate = True
                job = self.pool.submit(self.render, who, text)
            self.foreground += 1
        # A cache hit may invoke this callback synchronously.
        job.add_done_callback(self._finished)
        return job

    def prepare(self, who, text):
        with self.lock:
            if self.foreground or self.background:
                return None
            options = self.options()
            job = self.pool.submit(self.synthesize, who, text, options)
            self.background = ((who, text), options, job)
        try:
            return job.result()
        except Exception:
            if not options.terminate:
                raise
            return None
        finally:
            with self.lock:
                if self.background and self.background[2] is job:
                    self.background = None
