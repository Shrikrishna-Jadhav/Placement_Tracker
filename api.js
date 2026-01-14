// API Configuration
const API_CONFIG = {
    baseURL: "https://placementstracker-4.onrender.com/api"
};

// API Service Class
class APIService {
    constructor(baseURL) {
        this.baseURL = baseURL;
    }

    // Generic request method
    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        };

        if (config.body && typeof config.body === 'object') {
            config.body = JSON.stringify(config.body);
        }

        try {
            const response = await fetch(url, config);
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.message || `HTTP error! status: ${response.status}`);
            }
            
            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    // Generic CRUD operations
    async getAll(entity) {
        return this.request(`/${entity}`);
    }

    async getById(entity, id) {
        return this.request(`/${entity}/${id}`);
    }

    async create(entity, data) {
        return this.request(`/${entity}`, {
            method: 'POST',
            body: data
        });
    }

    async update(entity, id, data) {
        return this.request(`/${entity}/${id}`, {
            method: 'PUT',
            body: data
        });
    }

    async delete(entity, id) {
        return this.request(`/${entity}/${id}`, {
            method: 'DELETE'
        });
    }
}

// Create API service instance
const api = new APIService(API_CONFIG.baseURL);

// Entity-specific API methods
const StudentsAPI = {
    getAll: () => api.getAll('students'),
    getById: (id) => api.getById('students', id),
    create: (data) => api.create('students', data),
    update: (id, data) => api.update('students', id, data),
    delete: (id) => api.delete('students', id)
};

const CompaniesAPI = {
    getAll: () => api.getAll('companies'),
    getById: (id) => api.getById('companies', id),
    create: (data) => api.create('companies', data),
    update: (id, data) => api.update('companies', id, data),
    delete: (id) => api.delete('companies', id)
};

const CollegesAPI = {
    getAll: () => api.getAll('colleges'),
    getById: (id) => api.getById('colleges', id),
    create: (data) => api.create('colleges', data),
    update: (id, data) => api.update('colleges', id, data),
    delete: (id) => api.delete('colleges', id)
};

const JobRolesAPI = {
    getAll: () => api.getAll('job-roles'),
    getById: (id) => api.getById('job-roles', id),
    create: (data) => api.create('job-roles', data),
    update: (id, data) => api.update('job-roles', id, data),
    delete: (id) => api.delete('job-roles', id)
};

