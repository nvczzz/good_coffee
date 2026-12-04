import api from './api';

// Kiểm tra trạng thái hoạt động của backend API
export const checkHealth = async () => {
  return await api.get('/health');
};
