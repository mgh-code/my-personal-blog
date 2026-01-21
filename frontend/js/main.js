// 全局变量
let currentPage = 1;
let currentCategory = 'all';
let currentSearch = '';
let totalPages = 1;
const limit = 6; // 每页显示的文章数量

// DOM 加载完成后执行
document.addEventListener('DOMContentLoaded', function() {
    // 加载文章列表
    loadPosts();
    
    // 搜索框输入事件
    const searchInput = document.getElementById('searchInput');
    let searchTimeout;
    
    searchInput.addEventListener('input', function(e) {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            currentSearch = e.target.value;
            currentPage = 1;
            loadPosts();
        }, 500); // 防抖处理，500ms后执行搜索
    });
});

// 加载文章列表
async function loadPosts() {
    try {
        // 显示加载动画
        showLoading(true);
        
        // 构建查询参数
        const params = new URLSearchParams({
            page: currentPage,
            limit: limit,
        });
        
        if (currentCategory !== 'all') {
            params.append('category', currentCategory);
        }
        
        if (currentSearch) {
            params.append('search', currentSearch);
        }
        
        // 发送请求
        const response = await fetch(`http://localhost:5000/api/posts?${params}`);
        
        if (!response.ok) {
            throw new Error('网络请求失败');
        }
        
        const result = await response.json();
        
        // 渲染文章列表
        renderPosts(result.data);
        
        // 更新分页信息
        totalPages = result.totalPages || 1;
        updatePagination(result.total, result.currentPage);
        
    } catch (error) {
        console.error('加载文章失败:', error);
        showError('加载文章失败，请稍后重试');
    } finally {
        showLoading(false);
    }
}

// 渲染文章列表
function renderPosts(posts) {
    const postsContainer = document.getElementById('posts-list');
    const emptyState = document.getElementById('empty-state');
    
    if (!posts || posts.length === 0) {
        postsContainer.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }
    
    emptyState.style.display = 'none';
    
    postsContainer.innerHTML = posts.map(post => `
        <article class="post-card">
            ${post.featuredImage ? `
                <img src="${post.featuredImage}" alt="${post.title}" 
                     onerror="this.src='https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=400&h=200&fit=crop'">
            ` : `
                <div style="height: 200px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                            display: flex; align-items: center; justify-content: center; color: white;">
                    <i class="fas fa-newspaper" style="font-size: 3rem;"></i>
                </div>
            `}
            <div class="post-card-content">
                <h3>
                    <a href="post.html?slug=${post.slug}" onclick="viewPost('${post.slug}')">
                        ${post.title}
                    </a>
                </h3>
                <div class="post-meta">
                    <span><i class="far fa-calendar"></i> ${formatDate(post.createdAt)}</span>
                    <span><i class="far fa-folder"></i> ${post.category || '未分类'}</span>
                    <span><i class="far fa-eye"></i> ${post.views || 0}</span>
                    <span><i class="far fa-heart"></i> ${post.likes || 0}</span>
                </div>
                <p class="post-excerpt">
                    ${post.excerpt || post.content?.substring(0, 150) + '...' || '暂无摘要'}
                </p>
                ${post.tags && post.tags.length > 0 ? `
                    <div class="tags">
                        ${post.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                    </div>
                ` : ''}
            </div>
        </article>
    `).join('');
}

// 格式化日期
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

// 筛选文章
function filterPosts(category) {
    currentCategory = category;
    currentPage = 1;
    
    // 更新筛选按钮状态
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    loadPosts();
}

// 分页控制
function changePage(direction) {
    const newPage = currentPage + direction;
    
    if (newPage < 1 || newPage > totalPages) {
        return;
    }
    
    currentPage = newPage;
    loadPosts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// 更新分页信息
function updatePagination(total, currentPage) {
    const pagination = document.getElementById('pagination');
    const pageInfo = document.getElementById('pageInfo');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    
    if (total <= limit) {
        pagination.style.display = 'none';
        return;
    }
    
    pagination.style.display = 'flex';
    pageInfo.textContent = `第 ${currentPage} 页 / 共 ${totalPages} 页`;
    
    prevBtn.disabled = currentPage <= 1;
    nextBtn.disabled = currentPage >= totalPages;
}

// 查看文章详情
function viewPost(slug) {
    // 这里可以跳转到文章详情页，或者用模态框显示
    // 简单实现：跳转到详情页
    window.location.href = `post.html?slug=${slug}`;
}

// 显示/隐藏加载动画
function showLoading(show) {
    const loading = document.getElementById('loading');
    loading.style.display = show ? 'block' : 'none';
}

// 显示错误信息
function showError(message) {
    const postsContainer = document.getElementById('posts-list');
    postsContainer.innerHTML = `
        <div style="text-align: center; padding: 3rem; grid-column: 1 / -1;">
            <i class="fas fa-exclamation-triangle" style="font-size: 3rem; color: #ff6b6b; margin-bottom: 1rem;"></i>
            <h3>加载失败</h3>
            <p>${message}</p>
            <button onclick="loadPosts()" style="padding: 0.5rem 1.5rem; background: #007bff; color: white; border: none; border-radius: 5px; cursor: pointer;">
                重试
            </button>
        </div>
    `;
}

// 全局错误处理
window.onerror = function(msg, url, lineNo, columnNo, error) {
    console.error('全局错误:', msg, url, lineNo, columnNo, error);
    return false;
};