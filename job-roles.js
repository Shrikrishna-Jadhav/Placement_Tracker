// Job Roles page functionality
let jobRoles = [];
let allJobRoles = [];

// Load job roles
async function loadJobRoles() {
    showLoading();
    try {
        jobRoles = await JobRolesAPI.getAll();
        allJobRoles = [...jobRoles];
        renderJobRoles(jobRoles);
        showToast('Job roles loaded successfully', 'success');
    } catch (error) {
        console.error('Error loading job roles:', error);
        showToast('Error loading job roles', 'error');
        document.getElementById('jobRolesTableBody').innerHTML = 
            '<tr><td colspan="2" class="loading-row">Error loading job roles. Please try again.</td></tr>';
    } finally {
        hideLoading();
    }
}

// Render job roles table
function renderJobRoles(jobRolesToRender) {
    const tbody = document.getElementById('jobRolesTableBody');
    
    if (!jobRolesToRender || jobRolesToRender.length === 0) {
        tbody.innerHTML = '<tr><td colspan="2" class="loading-row">No job roles found</td></tr>';
        return;
    }

    tbody.innerHTML = jobRolesToRender.map(jobRole => `
        <tr>
            <td>${jobRole.role_id || '-'}</td>
            <td>${jobRole.title || '-'}</td>
        </tr>
    `).join('');
}

// Open job role modal
function openJobRoleModal() {
    const modal = document.getElementById('jobRoleModal');
    const title = document.getElementById('modalTitle');
    
    title.textContent = 'Add Job Role';
    resetForm('jobRoleForm');
    modal.classList.add('active');
    setupModalClose('jobRoleModal');
}

// Close job role modal
function closeJobRoleModal() {
    const modal = document.getElementById('jobRoleModal');
    modal.classList.remove('active');
    resetForm('jobRoleForm');
}

// Handle job role form submit
async function handleJobRoleSubmit(event) {
    event.preventDefault();
    
    const formData = {
        title: document.getElementById('jobRoleTitle').value
    };

    showLoading();
    try {
        await JobRolesAPI.create(formData);
        showToast('Job role created successfully', 'success');
        closeJobRoleModal();
        loadJobRoles();
    } catch (error) {
        console.error('Error creating job role:', error);
        showToast(error.message || 'Error creating job role', 'error');
    } finally {
        hideLoading();
    }
}

// Search job roles
function searchJobRoles(query) {
    if (!query.trim()) {
        renderJobRoles(allJobRoles);
        return;
    }

    const filtered = allJobRoles.filter(jobRole => {
        const searchStr = query.toLowerCase();
        return (
            (jobRole.title && jobRole.title.toLowerCase().includes(searchStr)) ||
            (jobRole.role_id && jobRole.role_id.toLowerCase().includes(searchStr))
        );
    });

    renderJobRoles(filtered);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    loadJobRoles();
    
    // Setup search
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', debounce((e) => {
            searchJobRoles(e.target.value);
        }, 300));
    }
});
