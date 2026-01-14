// Colleges page functionality
let colleges = [];
let allColleges = [];

// Load colleges
async function loadColleges() {
    showLoading();
    try {
        colleges = await CollegesAPI.getAll();
        allColleges = [...colleges];
        renderColleges(colleges);
        showToast('Colleges loaded successfully', 'success');
    } catch (error) {
        console.error('Error loading colleges:', error);
        showToast('Error loading colleges', 'error');
        document.getElementById('collegesTableBody').innerHTML = 
            '<tr><td colspan="8" class="loading-row">Error loading colleges. Please try again.</td></tr>';
    } finally {
        hideLoading();
    }
}

// Render colleges table
function renderColleges(collegesToRender) {
    const tbody = document.getElementById('collegesTableBody');
    
    if (!collegesToRender || collegesToRender.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="loading-row">No colleges found</td></tr>';
        return;
    }

    tbody.innerHTML = collegesToRender.map(college => {
        const location = college.location || {};
        const locationStr = location.city && location.state 
            ? `${location.city}, ${location.state}, ${location.country || ''}`.trim()
            : '-';
        const departments = Array.isArray(college.departments) 
            ? college.departments.join(', ') 
            : '-';
        
        return `
            <tr>
                <td>${college.college_id || '-'}</td>
                <td>${college.name || '-'}</td>
                <td>${college.type || '-'}</td>
                <td>${college.affiliated_to || '-'}</td>
                <td>${college.established_year || '-'}</td>
                <td>${locationStr}</td>
                <td>${departments}</td>
                <td>${college.total_students || '-'}</td>
            </tr>
        `;
    }).join('');
}

// Open college modal
function openCollegeModal() {
    const modal = document.getElementById('collegeModal');
    const title = document.getElementById('modalTitle');
    
    title.textContent = 'Add College';
    resetForm('collegeForm');
    modal.classList.add('active');
    setupModalClose('collegeModal');
}

// Close college modal
function closeCollegeModal() {
    const modal = document.getElementById('collegeModal');
    modal.classList.remove('active');
    resetForm('collegeForm');
}

// Handle college form submit
async function handleCollegeSubmit(event) {
    event.preventDefault();
    
    // Parse departments from comma-separated string
    const departmentsInput = document.getElementById('collegeDepartments').value;
    const departments = departmentsInput.split(',').map(d => d.trim()).filter(d => d);
    
    const formData = {
        name: document.getElementById('collegeName').value,
        type: document.getElementById('collegeType').value,
        affiliated_to: document.getElementById('collegeAffiliated').value,
        established_year: parseInt(document.getElementById('collegeEstablished').value),
        location: {
            city: document.getElementById('collegeCity').value,
            state: document.getElementById('collegeState').value,
            country: document.getElementById('collegeCountry').value,
            pincode: document.getElementById('collegePincode').value
        },
        departments: departments,
        total_students: parseInt(document.getElementById('collegeTotalStudents').value)
    };

    showLoading();
    try {
        await CollegesAPI.create(formData);
        showToast('College created successfully', 'success');
        closeCollegeModal();
        loadColleges();
    } catch (error) {
        console.error('Error creating college:', error);
        showToast(error.message || 'Error creating college', 'error');
    } finally {
        hideLoading();
    }
}

// Search colleges
function searchColleges(query) {
    if (!query.trim()) {
        renderColleges(allColleges);
        return;
    }

    const filtered = allColleges.filter(college => {
        const searchStr = query.toLowerCase();
        const location = college.location || {};
        
        return (
            (college.name && college.name.toLowerCase().includes(searchStr)) ||
            (college.type && college.type.toLowerCase().includes(searchStr)) ||
            (college.affiliated_to && college.affiliated_to.toLowerCase().includes(searchStr)) ||
            (college.college_id && college.college_id.toLowerCase().includes(searchStr)) ||
            (location.city && location.city.toLowerCase().includes(searchStr)) ||
            (location.state && location.state.toLowerCase().includes(searchStr)) ||
            (Array.isArray(college.departments) && college.departments.some(d => 
                d.toLowerCase().includes(searchStr)
            ))
        );
    });

    renderColleges(filtered);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    loadColleges();
    
    // Setup search
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', debounce((e) => {
            searchColleges(e.target.value);
        }, 300));
    }
});
