import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

export const uploadDataset = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  
  const response = await api.post('/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const sendChatCommand = async (command, datasetId) => {
  const response = await api.post('/chat', {
    command,
    dataset_id: datasetId,
  });
  return response.data;
};

export const getDatasetInfo = async (datasetId) => {
  const response = await api.get(`/dataset/${datasetId}/info`);
  return response.data;
};

export const getChangeLogs = async (datasetId) => {
  const response = await api.get(`/dataset/${datasetId}/logs`);
  return response.data;
};

export const exportDataset = async (datasetId) => {
  const response = await api.get(`/dataset/${datasetId}/export`, {
    responseType: 'blob',
  });
  return response.data;
};

export const compareDataset = async (datasetId) => {
  const response = await api.get(`/dataset/${datasetId}/compare`);
  return response.data;
};

export const getDataQuality = async (datasetId) => {
  const response = await api.get(`/dataset/${datasetId}/quality`);
  return response.data;
};