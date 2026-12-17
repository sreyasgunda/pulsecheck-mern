import axios from 'axios';

const API = axios.create({
  baseURL: '/api/monitors',
});

export const fetchMonitors = async (params = {}) => {
  const { data } = await API.get('/', { params });
  return data;
};

export const addMonitor = async (payload) => {
  const { data } = await API.post('/', payload);
  return data;
};

export const pingSingleMonitor = async (id) => {
  const { data } = await API.post(`/${id}/ping`);
  return data;
};

export const pingAllMonitors = async () => {
  const { data } = await API.post('/ping-all');
  return data;
};

export const removeMonitor = async (id) => {
  const { data } = await API.delete(`/${id}`);
  return data;
};