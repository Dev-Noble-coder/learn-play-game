"""Speaks English lines with Microsoft's Nigerian voices. Called by make-voices.mjs with a list of jobs."""
import asyncio, json, os, sys
import edge_tts

async def one(job, gate):
    async with gate:
        for attempt in range(3):
            try:
                await edge_tts.Communicate(job["text"], job["voice"], pitch=job["pitch"], rate=job["rate"]).save(job["file"])
                print("ok", os.path.basename(job["file"])); return
            except Exception as e:
                if attempt == 2:
                    print(os.path.basename(job["file"]), repr(e)[:200], file=sys.stderr)
                    if os.path.exists(job["file"]): os.remove(job["file"])
                await asyncio.sleep(1 + attempt)

async def main():
    gate = asyncio.Semaphore(8)
    await asyncio.gather(*(one(j, gate) for j in json.loads(sys.stdin.read())))

asyncio.run(main())
