import axios from 'axios';

const API = axios.create({
    baseURL: '/api',
});

export async function getHunts() {
    const response = await API.get('/hunts');
    return response.data;
}

export async function createHunt(name) {
    const response = await API.post('/hunts', { name });
    return response.data;
}

export async function updateHunt(id, data) {
    const response = await API.put(`/hunts/${id}`, data);
    return response.data;
}

export async function deleteHunt(id) {
    const response = await API.delete(`/hunts/${id}`);
    return response.data;
}

// Save current PP and total move counter
export async function saveHuntProgress(id, progress) {
    const response = await axios.put(`${API_URL}/${id}/progress`, progress);

    return response.data;
}
