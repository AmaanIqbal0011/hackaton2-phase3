import asyncio
import sys

# Set the event loop policy for Windows before anything else
if sys.platform == "win32":
    try:
        from asyncio import WindowsProactorEventLoopPolicy, WindowsSelectorEventLoopPolicy
        if isinstance(asyncio.get_event_loop_policy(), WindowsProactorEventLoopPolicy):
            asyncio.set_event_loop_policy(WindowsSelectorEventLoopPolicy())
        print("Windows event loop policy set successfully")
    except ImportError:
        print("Could not set Windows event loop policy")

# Now run the main application
if __name__ == "__main__":
    import uvicorn
    
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)