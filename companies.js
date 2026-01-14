// Companies page functionality
let companies = [];
let allCompanies = [];

// Load companies
async function loadCompanies() {
    showLoading();
    try {
        companies = await CompaniesAPI.getAll();
        allCompanies = [...companies];
        renderCompanies(companies);
        showToast('Companies loaded successfully', 'success');
    } catch (error) {
        console.error('Error loading companies:', error);
        showToast('Error loading companies', 'error');
        document.getElementById('companiesTableBody').innerHTML = 
            '<tr><td colspan="3" class="loading-row">Error loading companies. Please try again.</td></tr>';
    } finally {
        hideLoading();
    }
}

// Render companies table
function renderCompanies(companiesToRender) {
    const tbody = document.getElementById('companiesTableBody');
    
    if (!companiesToRender || companiesToRender.length === 0) {
        tbody.innerHTML = '<tr><td colspan="3" class="loading-row">No companies found</td></tr>';
        return;
    }

    tbody.innerHTML = companiesToRender.map(company => `
        <tr>
            <td>${company.company_id || '-'}</td>
            <td>${company.name || '-'}</td>
            <td>${company.industry || '-'}</td>
        </tr>
    `).join('');
}

// Open company modal
function openCompanyModal() {
    const modal = document.getElementById('companyModal');
    const title = document.getElementById('modalTitle');
    
    title.textContent = 'Add Company';
    resetForm('companyForm');
    modal.classList.add('active');
    setupModalClose('companyModal');
}

// Close company modal
function closeCompanyModal() {
    const modal = document.getElementById('companyModal');
    modal.classList.remove('active');
    resetForm('companyForm');
}

// Handle company form submit
async function handleCompanySubmit(event) {
    event.preventDefault();
    
    const formData = {
        name: document.getElementById('companyName').value,
        industry: document.getElementById('companyIndustry').value
    };

    showLoading();
    try {
        await CompaniesAPI.create(formData);
        showToast('Company created successfully', 'success');
        closeCompanyModal();
        loadCompanies();
    } catch (error) {
        console.error('Error creating company:', error);
        showToast(error.message || 'Error creating company', 'error');
    } finally {
        hideLoading();
    }
}

// Search companies
function searchCompanies(query) {
    if (!query.trim()) {
        renderCompanies(allCompanies);
        return;
    }

    const filtered = allCompanies.filter(company => {
        const searchStr = query.toLowerCase();
        return (
            (company.name && company.name.toLowerCase().includes(searchStr)) ||
            (company.industry && company.industry.toLowerCase().includes(searchStr)) ||
            (company.company_id && company.company_id.toLowerCase().includes(searchStr))
        );
    });

    renderCompanies(filtered);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    loadCompanies();
    
    // Setup search
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', debounce((e) => {
            searchCompanies(e.target.value);
        }, 300));
    }
});
