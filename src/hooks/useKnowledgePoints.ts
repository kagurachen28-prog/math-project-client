import { useState, useEffect } from 'react';
import { KnowledgePoint, ApiError } from '@iamtouchskyer/math-project-types';
import apiService from '../services/api';

interface UseKnowledgePointsOptions {
  category?: string;
  limit?: number;
  offset?: number;
}

interface UseKnowledgePointsReturn {
  knowledgePoints: KnowledgePoint[];
  loading: boolean;
  error: ApiError | null;
  hasMore: boolean;
  total: number;
  refetch: () => Promise<void>;
  loadMore: () => Promise<void>;
}

export function useKnowledgePoints(options: UseKnowledgePointsOptions = {}): UseKnowledgePointsReturn {
  const [knowledgePoints, setKnowledgePoints] = useState<KnowledgePoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(options.offset || 0);
  
  const limit = options.limit || 20;
  
  const fetchKnowledgePoints = async (newOffset: number = 0, append: boolean = false) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await apiService.getKnowledgePoints({
        category: options.category,
        offset: newOffset,
        limit
      });
      
      if (response.success && response.data) {
        if (append) {
          setKnowledgePoints(prev => [...prev, ...response.data!.items]);
        } else {
          setKnowledgePoints(response.data.items);
        }
        setHasMore(response.data.hasMore);
        setTotal(response.data.total);
        setOffset(newOffset);
      } else {
        setError({
          code: 'FETCH_ERROR',
          message: response.error || 'Failed to fetch knowledge points',
          timestamp: new Date().toISOString()
        });
      }
    } catch (err) {
      setError({
        code: 'NETWORK_ERROR',
        message: err instanceof Error ? err.message : 'Network error',
        timestamp: new Date().toISOString()
      });
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    fetchKnowledgePoints(0);
  }, [options.category]);
  
  const refetch = async () => {
    await fetchKnowledgePoints(0);
  };
  
  const loadMore = async () => {
    if (!loading && hasMore) {
      await fetchKnowledgePoints(offset + limit, true);
    }
  };
  
  return {
    knowledgePoints,
    loading,
    error,
    hasMore,
    total,
    refetch,
    loadMore
  };
}