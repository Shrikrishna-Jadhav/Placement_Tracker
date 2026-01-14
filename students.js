// Students page functionality
let students = [];
let editingStudentId = null;
let allStudents = [];
let currentFilter = 'all';
let itemsPerPage = 6; // Number of cards per page
let placedCurrentPage = 1;
let unplacedCurrentPage = 1;

// Load students
async function loadStudents() {
    showLoading();
    try {
        students = await StudentsAPI.getAll();
        allStudents = [...students];
        renderStudents(students);
        showToast('Students loaded successfully', 'success');
    } catch (error) {
        console.error('Error loading students:', error);
        showToast('Error loading students', 'error');
        document.getElementById('placedStudentsGrid').innerHTML = 
            '<div class="loading-row">Error loading students. Please try again.</div>';
        document.getElementById('unplacedStudentsGrid').innerHTML = 
            '<div class="loading-row">Error loading students. Please try again.</div>';
    } finally {
        hideLoading();
    }
}

// Render students as cards
function renderStudents(studentsToRender) {
    // Reset pagination when rendering new data
    placedCurrentPage = 1;
    unplacedCurrentPage = 1;

    if (!studentsToRender || studentsToRender.length === 0) {
        document.getElementById('placedStudentsGrid').innerHTML = 
            '<div class="loading-row">No placed students found</div>';
        document.getElementById('unplacedStudentsGrid').innerHTML = 
            '<div class="loading-row">No unplaced students found</div>';
        document.getElementById('placedCount').textContent = '0';
        document.getElementById('unplacedCount').textContent = '0';
        document.getElementById('placedPagination').innerHTML = '';
        document.getElementById('unplacedPagination').innerHTML = '';
        return;
    }

    // Separate placed and unplaced students
    const placedStudents = studentsToRender.filter(s => 
        s.placement_status && s.placement_status.toLowerCase() === 'placed'
    );
    const unplacedStudents = studentsToRender.filter(s => 
        !s.placement_status || s.placement_status.toLowerCase() !== 'placed'
    );

    // Update counts
    document.getElementById('placedCount').textContent = placedStudents.length;
    document.getElementById('unplacedCount').textContent = unplacedStudents.length;

    // Render placed students with pagination
    renderStudentSection(placedStudents, 'placed', placedCurrentPage);
    
    // Render unplaced students with pagination
    renderStudentSection(unplacedStudents, 'unplaced', unplacedCurrentPage);

    // Show/hide sections based on filter
    applyFilter();
}

// Render student section with pagination
function renderStudentSection(studentsList, type, currentPage) {
    const gridId = type === 'placed' ? 'placedStudentsGrid' : 'unplacedStudentsGrid';
    const paginationId = type === 'placed' ? 'placedPagination' : 'unplacedPagination';
    
    if (studentsList.length === 0) {
        document.getElementById(gridId).innerHTML = 
            `<div class="loading-row">No ${type === 'placed' ? 'placed' : 'unplaced'} students found</div>`;
        document.getElementById(paginationId).innerHTML = '';
        return;
    }

    // Calculate pagination
    const totalPages = Math.ceil(studentsList.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedStudents = studentsList.slice(startIndex, endIndex);

    // Render cards
    document.getElementById(gridId).innerHTML = paginatedStudents
        .map(student => createStudentCard(student))
        .join('');

    // Render pagination
    renderPagination(totalPages, currentPage, type, paginationId);
}

// Render pagination controls
function renderPagination(totalPages, currentPage, type, paginationId) {
    if (totalPages <= 1) {
        document.getElementById(paginationId).innerHTML = '';
        return;
    }

    let paginationHTML = '<div class="pagination">';
    
    // Previous button
    paginationHTML += `
        <button class="pagination-btn ${currentPage === 1 ? 'disabled' : ''}" 
                onclick="goToPage('${type}', ${currentPage - 1})" 
                ${currentPage === 1 ? 'disabled' : ''}>
            ‹ Previous
        </button>
    `;

    // Page numbers
    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
    
    if (endPage - startPage < maxVisiblePages - 1) {
        startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    if (startPage > 1) {
        paginationHTML += `<button class="pagination-btn" onclick="goToPage('${type}', 1)">1</button>`;
        if (startPage > 2) {
            paginationHTML += `<span class="pagination-ellipsis">...</span>`;
        }
    }

    for (let i = startPage; i <= endPage; i++) {
        paginationHTML += `
            <button class="pagination-btn ${i === currentPage ? 'active' : ''}" 
                    onclick="goToPage('${type}', ${i})">
                ${i}
            </button>
        `;
    }

    if (endPage < totalPages) {
        if (endPage < totalPages - 1) {
            paginationHTML += `<span class="pagination-ellipsis">...</span>`;
        }
        paginationHTML += `<button class="pagination-btn" onclick="goToPage('${type}', ${totalPages})">${totalPages}</button>`;
    }

    // Next button
    paginationHTML += `
        <button class="pagination-btn ${currentPage === totalPages ? 'disabled' : ''}" 
                onclick="goToPage('${type}', ${currentPage + 1})" 
                ${currentPage === totalPages ? 'disabled' : ''}>
            Next ›
        </button>
    `;

    paginationHTML += '</div>';
    
    // Add page info
    const startIndex = (currentPage - 1) * itemsPerPage + 1;
    const endIndex = Math.min(currentPage * itemsPerPage, type === 'placed' ? 
        parseInt(document.getElementById('placedCount').textContent) : 
        parseInt(document.getElementById('unplacedCount').textContent));
    const total = type === 'placed' ? 
        parseInt(document.getElementById('placedCount').textContent) : 
        parseInt(document.getElementById('unplacedCount').textContent);
    
    paginationHTML += `<div class="pagination-info">Showing ${startIndex}-${endIndex} of ${total}</div>`;
    
    document.getElementById(paginationId).innerHTML = paginationHTML;
}

// Go to specific page
function goToPage(type, page) {
    if (type === 'placed') {
        placedCurrentPage = page;
    } else {
        unplacedCurrentPage = page;
    }
    
    // Get current filtered/searched students
    const searchQuery = document.getElementById('searchInput').value;
    let studentsToRender = searchQuery.trim() ? 
        allStudents.filter(student => {
            const searchStr = searchQuery.toLowerCase();
            const personalInfo = student.personal_info || {};
            const academicInfo = student.academic_info || {};
            
            return (
                (student.student_id && student.student_id.toLowerCase().includes(searchStr)) ||
                (personalInfo.full_name && personalInfo.full_name.toLowerCase().includes(searchStr)) ||
                (academicInfo.college_id && academicInfo.college_id.toLowerCase().includes(searchStr)) ||
                (academicInfo.department && academicInfo.department.toLowerCase().includes(searchStr)) ||
                (student.placement_status && student.placement_status.toLowerCase().includes(searchStr))
            );
        }) : allStudents;
    
    // Separate placed and unplaced
    const placedStudents = studentsToRender.filter(s => 
        s.placement_status && s.placement_status.toLowerCase() === 'placed'
    );
    const unplacedStudents = studentsToRender.filter(s => 
        !s.placement_status || s.placement_status.toLowerCase() !== 'placed'
    );
    
    // Render the specific section
    if (type === 'placed') {
        renderStudentSection(placedStudents, 'placed', placedCurrentPage);
    } else {
        renderStudentSection(unplacedStudents, 'unplaced', unplacedCurrentPage);
    }
    
    // Scroll to top of section
    const section = type === 'placed' ? 
        document.getElementById('placedSection') : 
        document.getElementById('unplacedSection');
    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Create student card HTML
function createStudentCard(student) {
    const personalInfo = student.personal_info || {};
    const academicInfo = student.academic_info || {};
    const skills = student.skills || {};
    const placementStatus = student.placement_status || 'Not Placed';
    const isPlaced = placementStatus.toLowerCase() === 'placed';

    // Get profile image or use default
    const profileImage = personalInfo.profile_image || '';
    const avatarContent = profileImage 
        ? `<img src="${profileImage}" alt="${personalInfo.full_name}" onerror="this.parentElement.innerHTML='👤'">`
        : '👤';

    // Format programming skills only
    const programmingSkills = (skills.programming || []).map(s => 
        `<span class="skill-tag">${s}</span>`
    ).join('');

    // Format date of birth
    const dob = personalInfo.date_of_birth ? formatDate(personalInfo.date_of_birth) : '-';

    return `
        <div class="student-card ${isPlaced ? 'placed' : 'unplaced'}">
            <div class="student-card-header">
                <div class="student-avatar">
                    ${avatarContent}
                </div>
                <div class="student-header-info">
                    <div class="student-name">${personalInfo.full_name || '-'}</div>
                    <div class="student-id">${student.student_id || '-'}</div>
                </div>
            </div>
            <div class="student-card-body">
                <div class="student-info-group">
                    <div class="info-label">Personal Information</div>
                    <div class="info-row">
                        <span class="info-label-small">Gender:</span>
                        <span class="info-value">${personalInfo.gender || '-'}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label-small">Date of Birth:</span>
                        <span class="info-value">${dob}</span>
                    </div>
                </div>
                <div class="student-info-group">
                    <div class="info-label">Academic Information</div>
                    <div class="info-row">
                        <span class="info-label-small">College ID:</span>
                        <span class="info-value">${academicInfo.college_id || '-'}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label-small">Department:</span>
                        <span class="info-value">${academicInfo.department || '-'}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label-small">Degree:</span>
                        <span class="info-value">${academicInfo.degree || '-'}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label-small">Graduation Year:</span>
                        <span class="info-value">${academicInfo.graduation_year || '-'}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label-small">CGPA:</span>
                        <span class="info-value">${academicInfo.cgpa || '-'}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label-small">Backlogs:</span>
                        <span class="info-value">${academicInfo.backlogs || '-'}</span>
                    </div>
                </div>
                ${programmingSkills ? `
                <div class="student-info-group">
                    <div class="info-label">Skills</div>
                    <div class="skill-category">
                        <div class="skill-category-label">Programming:</div>
                        <div class="skills-tags">${programmingSkills}</div>
                    </div>
                </div>
                ` : ''}
            </div>
            <div class="student-card-footer">
                <span class="placement-badge ${isPlaced ? 'placed' : 'unplaced'}">
                    ${placementStatus}
                </span>
                <div class="student-actions">
                    <button class="btn btn-sm btn-primary" onclick="editStudent('${student.student_id}')">
                        ✏️ Edit
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteStudent('${student.student_id}')">
                        🗑️ Delete
                    </button>
                </div>
            </div>
        </div>
    `;
}

// Filter students
function filterStudents(filter) {
    currentFilter = filter;
    
    // Reset pagination on filter change
    placedCurrentPage = 1;
    unplacedCurrentPage = 1;
    
    // Update active tab
    const tabs = document.querySelectorAll('.filter-tab');
    tabs.forEach((tab, index) => {
        tab.classList.remove('active');
        if (
            (filter === 'all' && index === 0) ||
            (filter === 'placed' && index === 1) ||
            (filter === 'unplaced' && index === 2)
        ) {
            tab.classList.add('active');
        }
    });
    
    applyFilter();
}

// Apply current filter
function applyFilter() {
    const placedSection = document.getElementById('placedSection');
    const unplacedSection = document.getElementById('unplacedSection');
    
    if (currentFilter === 'all') {
        placedSection.style.display = 'block';
        unplacedSection.style.display = 'block';
    } else if (currentFilter === 'placed') {
        placedSection.style.display = 'block';
        unplacedSection.style.display = 'none';
    } else if (currentFilter === 'unplaced') {
        placedSection.style.display = 'none';
        unplacedSection.style.display = 'block';
    }
}

// Open student modal
function openStudentModal(studentId = null) {
    const modal = document.getElementById('studentModal');
    const title = document.getElementById('modalTitle');
    
    editingStudentId = studentId;
    
    if (studentId) {
        title.textContent = 'Edit Student';
        loadStudentData(studentId);
    } else {
        title.textContent = 'Add Student';
        resetForm('studentForm');
    }
    
    modal.classList.add('active');
    setupModalClose('studentModal');
}

// Load student data for editing
async function loadStudentData(id) {
    showLoading();
    try {
        const student = await StudentsAPI.getById(id);
        const personalInfo = student.personal_info || {};
        const academicInfo = student.academic_info || {};
        
        document.getElementById('studentId').value = student.student_id || '';
        document.getElementById('studentName').value = personalInfo.full_name || '';
        document.getElementById('studentGender').value = personalInfo.gender || '';
        document.getElementById('studentDOB').value = personalInfo.date_of_birth || '';
        document.getElementById('studentProfileImage').value = personalInfo.profile_image || '';
        document.getElementById('studentCollege').value = academicInfo.college_id || '';
        document.getElementById('studentDepartment').value = academicInfo.department || '';
        document.getElementById('studentDegree').value = academicInfo.degree || '';
        document.getElementById('studentGraduationYear').value = academicInfo.graduation_year || '';
        document.getElementById('studentCGPA').value = academicInfo.cgpa || '';
        document.getElementById('studentBacklogs').value = academicInfo.backlogs || '';
        document.getElementById('studentPlacementStatus').value = student.placement_status || 'Not Placed';
    } catch (error) {
        console.error('Error loading student:', error);
        showToast('Error loading student data', 'error');
    } finally {
        hideLoading();
    }
}

// Close student modal
function closeStudentModal() {
    const modal = document.getElementById('studentModal');
    modal.classList.remove('active');
    resetForm('studentForm');
    editingStudentId = null;
}

// Handle student form submit
async function handleStudentSubmit(event) {
    event.preventDefault();
    
    const formData = {
        student_id: document.getElementById('studentId').value,
        personal_info: {
            full_name: document.getElementById('studentName').value,
            gender: document.getElementById('studentGender').value,
            date_of_birth: document.getElementById('studentDOB').value,
            profile_image: document.getElementById('studentProfileImage').value || ''
        },
        academic_info: {
            college_id: document.getElementById('studentCollege').value,
            department: document.getElementById('studentDepartment').value,
            degree: document.getElementById('studentDegree').value,
            graduation_year: document.getElementById('studentGraduationYear').value,
            cgpa: parseFloat(document.getElementById('studentCGPA').value) || 0,
            backlogs: parseInt(document.getElementById('studentBacklogs').value) || 0
        },
        skills: {
            programming: [],
            databases: [],
            tools: []
        },
        placement_status: document.getElementById('studentPlacementStatus').value
    };

    showLoading();
    try {
        if (editingStudentId) {
            await StudentsAPI.update(editingStudentId, formData);
            showToast('Student updated successfully', 'success');
        } else {
            await StudentsAPI.create(formData);
            showToast('Student created successfully', 'success');
        }
        
        closeStudentModal();
        loadStudents();
    } catch (error) {
        console.error('Error saving student:', error);
        showToast(error.message || 'Error saving student', 'error');
    } finally {
        hideLoading();
    }
}

// Edit student
function editStudent(id) {
    openStudentModal(id);
}

// Delete student
async function deleteStudent(id) {
    if (!confirmDelete('student')) return;

    showLoading();
    try {
        await StudentsAPI.delete(id);
        showToast('Student deleted successfully', 'success');
        loadStudents();
    } catch (error) {
        console.error('Error deleting student:', error);
        showToast(error.message || 'Error deleting student', 'error');
    } finally {
        hideLoading();
    }
}

// Search students
function searchStudents(query) {
    // Reset pagination on search
    placedCurrentPage = 1;
    unplacedCurrentPage = 1;
    
    if (!query.trim()) {
        renderStudents(allStudents);
        return;
    }

    const filtered = allStudents.filter(student => {
        const searchStr = query.toLowerCase();
        const personalInfo = student.personal_info || {};
        const academicInfo = student.academic_info || {};
        
        return (
            (student.student_id && student.student_id.toLowerCase().includes(searchStr)) ||
            (personalInfo.full_name && personalInfo.full_name.toLowerCase().includes(searchStr)) ||
            (academicInfo.college_id && academicInfo.college_id.toLowerCase().includes(searchStr)) ||
            (academicInfo.department && academicInfo.department.toLowerCase().includes(searchStr)) ||
            (student.placement_status && student.placement_status.toLowerCase().includes(searchStr))
        );
    });

    renderStudents(filtered);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    loadStudents();
    
    // Setup search
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', debounce((e) => {
            searchStudents(e.target.value);
        }, 300));
    }
    
    // Initialize filter
    currentFilter = 'all';
    applyFilter();
});
