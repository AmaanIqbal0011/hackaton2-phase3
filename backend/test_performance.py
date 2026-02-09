"""
Performance test to verify response times < 3 seconds (P95)
"""

import asyncio
import time
import statistics
import uuid
from agent import process_chat


async def test_performance():
    """
    Test the performance of the chat functionality to ensure response times are acceptable.
    """
    print("⏱️  Starting performance tests...\n")
    
    # Generate a user ID for testing
    user_id = str(uuid.uuid4())
    
    # Define test messages
    test_messages = [
        "Add a simple task",
        "What tasks do I have?",
        "Mark task 1 as completed",
        "Add another task with a longer description about performance testing",
        "Show my completed tasks"
    ]
    
    response_times = []
    
    print(f"Sending {len(test_messages)} test messages to measure response times...\n")
    
    for i, message in enumerate(test_messages):
        print(f"Message {i+1}/{len(test_messages)}: '{message}'")
        
        start_time = time.time()
        
        try:
            result = await process_chat(user_id, message)
            end_time = time.time()
            
            response_time = end_time - start_time
            response_times.append(response_time)
            
            print(f"  Response time: {response_time:.2f}s - {'✅ OK' if response_time < 3 else '❌ TOO SLOW'}")
        except Exception as e:
            end_time = time.time()
            response_time = end_time - start_time
            response_times.append(response_time)
            
            print(f"  Error after {response_time:.2f}s: {str(e)}")
    
    # Calculate statistics
    if response_times:
        avg_response_time = statistics.mean(response_times)
        median_response_time = statistics.median(response_times)
        p95_response_time = sorted(response_times)[int(len(response_times) * 0.95)]
        max_response_time = max(response_times)
        min_response_time = min(response_times)
        
        print(f"\n📊 Performance Results:")
        print(f"  Total requests: {len(response_times)}")
        print(f"  Average response time: {avg_response_time:.2f}s")
        print(f"  Median response time: {median_response_time:.2f}s")
        print(f"  P95 response time: {p95_response_time:.2f}s")
        print(f"  Min response time: {min_response_time:.2f}s")
        print(f"  Max response time: {max_response_time:.2f}s")
        
        # Check if P95 requirement is met
        if p95_response_time < 3.0:
            print(f"\n✅ PERFORMANCE GOAL MET: P95 response time ({p95_response_time:.2f}s) is under 3 seconds")
        else:
            print(f"\n❌ PERFORMANCE GOAL NOT MET: P95 response time ({p95_response_time:.2f}s) exceeds 3 seconds")
        
        # Check if average requirement is met
        if avg_response_time < 3.0:
            print(f"✅ AVERAGE PERFORMANCE GOAL MET: Average response time ({avg_response_time:.2f}s) is under 3 seconds")
        else:
            print(f"❌ AVERAGE PERFORMANCE GOAL NOT MET: Average response time ({avg_response_time:.2f}s) exceeds 3 seconds")
        
        return p95_response_time < 3.0
    else:
        print("❌ No response times recorded due to errors")
        return False


async def stress_test():
    """
    Perform a stress test with multiple concurrent requests.
    """
    print(f"\n💥 Starting stress test with concurrent requests...")
    
    user_id = str(uuid.uuid4())
    message = "Add a stress test task"
    
    # Send multiple requests concurrently
    start_time = time.time()
    
    tasks = []
    for i in range(10):  # 10 concurrent requests
        task = process_chat(user_id, f"{message} #{i}")
        tasks.append(task)
    
    results = await asyncio.gather(*tasks, return_exceptions=True)
    
    end_time = time.time()
    total_time = end_time - start_time
    
    successful_requests = sum(1 for r in results if not isinstance(r, Exception))
    failed_requests = len(results) - successful_requests
    
    print(f"Stress test completed in {total_time:.2f}s")
    print(f"Successful requests: {successful_requests}")
    print(f"Failed requests: {failed_requests}")
    
    if failed_requests == 0:
        print("✅ Stress test completed successfully - all requests processed")
        return True
    else:
        print(f"⚠️  Stress test had {failed_requests} failed requests")
        return False


async def run_all_performance_tests():
    """
    Run all performance tests.
    """
    print("🚀 Running comprehensive performance tests...\n")
    
    # Run basic performance test
    perf_success = await test_performance()
    
    # Run stress test
    stress_success = await stress_test()
    
    print(f"\n🎯 Performance Test Summary:")
    print(f"  Basic performance test: {'✅ PASSED' if perf_success else '❌ FAILED'}")
    print(f"  Stress test: {'✅ PASSED' if stress_success else '❌ FAILED'}")
    
    if perf_success and stress_success:
        print(f"\n🎉 All performance tests passed!")
        print("✅ Response times meet requirements (P95 < 3 seconds)")
        print("✅ System handles concurrent requests well")
        return True
    else:
        print(f"\n⚠️  Some performance tests failed.")
        return False


if __name__ == "__main__":
    asyncio.run(run_all_performance_tests())