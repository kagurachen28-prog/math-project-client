import { renderHook, act } from '@testing-library/react';
import useCountdown from '../../../components/ErrorPages/useCountdown';

describe('useCountdown', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  it('should initialize with the given seconds', () => {
    const { result } = renderHook(() => useCountdown(30));
    
    expect(result.current.seconds).toBe(30);
    expect(result.current.isActive).toBe(true);
    expect(result.current.isFinished).toBe(false);
  });

  it('should count down each second', () => {
    const { result } = renderHook(() => useCountdown(3));
    
    expect(result.current.seconds).toBe(3);
    
    act(() => {
      jest.advanceTimersByTime(1000);
    });
    expect(result.current.seconds).toBe(2);
    
    act(() => {
      jest.advanceTimersByTime(1000);
    });
    expect(result.current.seconds).toBe(1);
    
    act(() => {
      jest.advanceTimersByTime(1000);
    });
    expect(result.current.seconds).toBe(0);
    expect(result.current.isFinished).toBe(true);
  });

  it('should stop counting when reaching zero', () => {
    const { result } = renderHook(() => useCountdown(1));
    
    act(() => {
      jest.advanceTimersByTime(1000);
    });
    expect(result.current.seconds).toBe(0);
    expect(result.current.isActive).toBe(false);
    
    act(() => {
      jest.advanceTimersByTime(1000);
    });
    expect(result.current.seconds).toBe(0);
  });

  it('should pause the countdown', () => {
    const { result } = renderHook(() => useCountdown(5));
    
    act(() => {
      jest.advanceTimersByTime(1000);
    });
    expect(result.current.seconds).toBe(4);
    
    act(() => {
      result.current.pause();
    });
    
    act(() => {
      jest.advanceTimersByTime(2000);
    });
    expect(result.current.seconds).toBe(4);
    expect(result.current.isActive).toBe(false);
  });

  it('should resume the countdown', () => {
    const { result } = renderHook(() => useCountdown(5));
    
    act(() => {
      result.current.pause();
    });
    
    act(() => {
      jest.advanceTimersByTime(1000);
    });
    expect(result.current.seconds).toBe(5);
    
    act(() => {
      result.current.resume();
    });
    
    act(() => {
      jest.advanceTimersByTime(1000);
    });
    expect(result.current.seconds).toBe(4);
  });

  it('should reset the countdown', () => {
    const { result } = renderHook(() => useCountdown(10));
    
    act(() => {
      jest.advanceTimersByTime(5000);
    });
    expect(result.current.seconds).toBe(5);
    
    act(() => {
      result.current.reset();
    });
    expect(result.current.seconds).toBe(10);
    expect(result.current.isActive).toBe(true);
  });

  it('should use default value of 60 when no initial value provided', () => {
    const { result } = renderHook(() => useCountdown());
    
    expect(result.current.seconds).toBe(60);
  });
});