// Dashboard functionality
let allData = {
    students: [],
    companies: [],
    colleges: [],
    jobRoles: []
};

// Load dashboard data
async function loadDashboard() {
    showLoading();
    try {
        const [students, companies, colleges, jobRoles] = await Promise.all([
            StudentsAPI.getAll().catch(() => []),
            CompaniesAPI.getAll().catch(() => []),
            CollegesAPI.getAll().catch(() => []),
            JobRolesAPI.getAll().catch(() => [])
        ]);

        allData = { students, companies, colleges, jobRoles };

        // Update statistics
        document.getElementById('studentsCount').textContent = students.length || 0;
        document.getElementById('companiesCount').textContent = companies.length || 0;
        document.getElementById('collegesCount').textContent = colleges.length || 0;
        document.getElementById('jobRolesCount').textContent = jobRoles.length || 0;

        // Don't show toast on initial load to avoid noise
        if (students.length > 0 || companies.length > 0) {
            // Silent load
        }
    } catch (error) {
        console.error('Error loading dashboard:', error);
        showToast('Error loading dashboard data', 'error');
    } finally {
        hideLoading();
    }
}

// Refresh dashboard
function refreshDashboard() {
    loadDashboard();
}

// Initialize dashboard on page load
document.addEventListener('DOMContentLoaded', () => {
    loadDashboard();
});

