import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-hot-toast';

export const useData = (service) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const result = await service.getAll();
      setData(Array.isArray(result) ? result : []);
      setError(null);
    } catch (err) {
      console.error('Error fetching data:', err);
      setError(err.message);
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  }, [service]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const create = async (newData) => {
    try {
      const created = await service.create(newData);
      setData(prev => [...prev, created]);
      toast.success('Created successfully');
      return created;
    } catch (err) {
      console.error('Error creating:', err);
      toast.error('Failed to create');
      throw err;
    }
  };

  const update = async (id, updatedData) => {
    try {
      const updated = await service.update(id, updatedData);
      setData(prev => prev.map(item => item.id === id ? updated : item));
      toast.success('Updated successfully');
      return updated;
    } catch (err) {
      console.error('Error updating:', err);
      toast.error('Failed to update');
      throw err;
    }
  };

  const remove = async (id) => {
    try {
      await service.delete(id);
      setData(prev => prev.filter(item => item.id !== id));
      toast.success('Deleted successfully');
    } catch (err) {
      console.error('Error deleting:', err);
      toast.error('Failed to delete');
      throw err;
    }
  };

  const refresh = () => {
    fetchData();
  };

  return {
    data,
    loading,
    error,
    create,
    update,
    remove,
    refresh,
  };
};