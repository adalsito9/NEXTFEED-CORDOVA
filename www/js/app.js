// const API_BASE_URL = 'https://miproyectoapi.pagekite.me/api';

const API_BASE_URL = 'http://localhost:3000/api';

let currentToken = localStorage.getItem('jwtToken') || null;
let currentUsername = localStorage.getItem('username') || null;
let currentUserId = localStorage.getItem('userId') || null;
let currentUserRole = localStorage.getItem('userRole') || null;

let currentPage = 1;
let totalPages = 1;

// Usar DOMContentLoaded para asegurar que los elementos existen
document.addEventListener('DOMContentLoaded', onDeviceReady);

function onDeviceReady() {
    if (document.getElementById('loginTabButton')) document.getElementById('loginTabButton').addEventListener('click', () => showAuthTab('loginTab'));
    if (document.getElementById('registerTabButton')) document.getElementById('registerTabButton').addEventListener('click', () => showAuthTab('registerTab'));
    if (document.getElementById('loginButton')) document.getElementById('loginButton').addEventListener('click', handleLogin);
    if (document.getElementById('registerButton')) document.getElementById('registerButton').addEventListener('click', handleRegister);
    if (document.getElementById('createPostButton')) document.getElementById('createPostButton').addEventListener('click', showCreatePostScreen);
    if (document.getElementById('profileButton')) document.getElementById('profileButton').addEventListener('click', showProfileScreen);
    if (document.getElementById('logoutButton')) document.getElementById('logoutButton').addEventListener('click', handleLogout);
    if (document.getElementById('searchButton')) document.getElementById('searchButton').addEventListener('click', fetchPosts);
    if (document.getElementById('prevPageButton')) document.getElementById('prevPageButton').addEventListener('click', () => changePage(-1));
    if (document.getElementById('nextPageButton')) document.getElementById('nextPageButton').addEventListener('click', () => changePage(1));
    if (document.getElementById('savePostButton')) document.getElementById('savePostButton').addEventListener('click', handlePostSubmit);
    if (document.getElementById('cancelPostButton')) document.getElementById('cancelPostButton').addEventListener('click', showMainAppScreen);
    if (document.getElementById('updateProfileButton')) document.getElementById('updateProfileButton').addEventListener('click', updateProfile);
    if (document.getElementById('backToMainButton')) document.getElementById('backToMainButton').addEventListener('click', showMainAppScreen);

    checkAuthStatus();
}

function displayMessage(message, type = 'info') {
    const appMessage = document.getElementById('appMessage');
    if (!appMessage) return;
    appMessage.textContent = message;
    appMessage.className = `message ${type}`;
    appMessage.style.display = 'block';
    setTimeout(() => { appMessage.style.display = 'none'; }, 5000);
}

function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.style.display = 'none';
        screen.classList.remove('active');
    });
    const target = document.getElementById(screenId);
    if (target) {
        target.style.display = 'block';
        target.classList.add('active');
    }

    // Mostrar barra solo en pantallas autenticadas
    const bottomNav = document.getElementById('bottomNav');
    if (bottomNav) {
        const authScreens = ['authScreen'];
        bottomNav.style.display = authScreens.includes(screenId) ? 'none' : 'flex';
    }
}

function showAuthTab(tabId) {
    document.querySelectorAll('#authScreen .tab-content').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.tab-button').forEach(btn => btn.classList.remove('active'));
    const tabElement = document.getElementById(tabId);
    if (tabElement) tabElement.classList.add('active');
    if (tabId === 'loginTab') {
        const btn = document.getElementById('loginTabButton');
        if (btn) btn.classList.add('active');
        if (document.getElementById('loginUsername')) document.getElementById('loginUsername').value = '';
        if (document.getElementById('loginPassword')) document.getElementById('loginPassword').value = '';
    } else if (tabId === 'registerTab') {
        const btn = document.getElementById('registerTabButton');
        if (btn) btn.classList.add('active');
        if (document.getElementById('registerUsername')) document.getElementById('registerUsername').value = '';
        if (document.getElementById('registerPassword')) document.getElementById('registerPassword').value = '';
    }
}

function checkAuthStatus() {
    if (currentToken) {
        showMainAppScreen();
        fetchPosts();
    } else {
        showScreen('authScreen');
        showAuthTab('loginTab');
    }
}

async function handleRegister() {
    const username = document.getElementById('registerUsername') ? document.getElementById('registerUsername').value : '';
    const email = document.getElementById('registerEmail') ? document.getElementById('registerEmail').value : '';
    const password = document.getElementById('registerPassword') ? document.getElementById('registerPassword').value : '';
    if (!username || !email || !password) {
        displayMessage('Usuario, correo y contraseña son obligatorios', 'error');
        return;
    }
    try {
        const response = await fetch(`${API_BASE_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, email, password })
        });
        const data = await response.json();
        if (response.ok) {
            displayMessage(data.mensaje || 'Usuario registrado correctamente', 'success');
            showAuthTab('loginTab');
        } else {
            displayMessage(data.mensaje || 'Error al registrar', 'error');
        }
    } catch (error) {
        displayMessage('Error de conexión al registrar', 'error');
    }
}



async function handleLogin() {
    const email = document.getElementById('loginEmail') ? document.getElementById('loginEmail').value : '';
    const password = document.getElementById('loginPassword') ? document.getElementById('loginPassword').value : '';
    if (!email || !password) {
        displayMessage('Correo y contraseña son obligatorios', 'error');
        return;
    }
    try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await response.json();
        if (response.ok) {
            storeAuthData(data.token, data.user.username, data.user.id, data.user.role, data.user.email, data.user.avatarUrl);
            displayMessage(data.mensaje || 'Login exitoso', 'success');
        checkAvatarSetup(); // Cambia esto de showMainAppScreen() a checkAvatarSetup()
            fetchPosts();
        } else {
            displayMessage(data.mensaje || 'Correo o contraseña incorrectos', 'error');
        }
    } catch (error) {
        displayMessage('Error de conexión al iniciar sesión', 'error');
    }
}

function handleLogout() {
    localStorage.removeItem('jwtToken');
    localStorage.removeItem('username');
    localStorage.removeItem('userId');
    localStorage.removeItem('userRole');
    currentToken = null;
    currentUsername = null;
    currentUserId = null;
    currentUserRole = null;
    displayMessage('Sesión cerrada', 'info');
    showScreen('authScreen');
    showAuthTab('loginTab');
}

function storeAuthData(token, username, userId, userRole, email, avatarUrl = '') {
    localStorage.setItem('jwtToken', token);
    localStorage.setItem('username', username);
    localStorage.setItem('userId', userId);
    localStorage.setItem('userRole', userRole);
    localStorage.setItem('email', email);
    localStorage.setItem('avatarUrl', avatarUrl || '');
    
    currentToken = token;
    currentUsername = username;
    currentUserId = userId;
    currentUserRole = userRole;
    currentUserEmail = email;
}

// --- Publicaciones ---




async function checkAvatarSetup() {
    const response = await fetch(`${API_BASE_URL}/profile/_id/${currentUserId}`, {
        headers: { 'Authorization': `Bearer ${currentToken}` }
    });
    
    if (response.ok) {
        const data = await response.json();
        const profile = (data.profiles && data.profiles[0]) || data.profile || {};
        
        // Si no tiene avatarUrl o está vacío, mostrar pantalla de setup
        if (!profile.avatarUrl || profile.avatarUrl.trim() === '') {
            showScreen('avatarSetupScreen');
            setupAvatarEventListeners();
        } else {
            showMainAppScreen();
        }
    } else {
        showMainAppScreen();
    }
}

function setupAvatarEventListeners() {
    // Preview de la imagen al escribir la URL
    document.getElementById('avatarUrlInput')?.addEventListener('input', function() {
        const url = this.value.trim();
        const preview = document.getElementById('avatarPreview');
        if (url) {
            preview.src = url;
        } else {
            preview.src = 'https://via.placeholder.com/150';
        }
    });

    // Botón de subir avatar
    document.getElementById('uploadAvatarBtn')?.addEventListener('click', async function() {
        const avatarUrl = document.getElementById('avatarUrlInput')?.value.trim();
        
        if (!avatarUrl) {
            displayMessage('Por favor ingresa una URL válida', 'error');
            return;
        }

        try {
            const response = await fetch(`${API_BASE_URL}/profile/avatar`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${currentToken}`
                },
                body: JSON.stringify({ avatarUrl })
            });

            const data = await response.json();
            
            if (response.ok && data.success) {
                localStorage.setItem('avatarUrl', avatarUrl);
                displayMessage('Avatar actualizado exitosamente', 'success');
                showMainAppScreen();
                fetchPosts();
            } else {
                throw new Error(data.message || 'Error al actualizar avatar');
            }
        } catch (error) {
            displayMessage(error.message, 'error');
        }
    });

    // Botón de saltar
    document.getElementById('skipAvatarBtn')?.addEventListener('click', function() {
        displayMessage('Puedes agregar una foto de perfil más tarde en tu configuración', 'info');
        showMainAppScreen();
        fetchPosts();
    });
}



async function fetchPosts() {
    const postsList = document.getElementById('postsList');
    if (!postsList) return;
    postsList.innerHTML = '<div class="loading-spinner">Cargando publicaciones...</div>';
    const currentSearchTerm = document.getElementById('postSearchInput') ? document.getElementById('postSearchInput').value.trim() : '';

    let url;
    if (currentSearchTerm) {
        url = `${API_BASE_URL}/posts/title/${encodeURIComponent(currentSearchTerm)}?page=${currentPage}&limit=5`;
    } else {
        url = `${API_BASE_URL}/posts?page=${currentPage}&limit=5`;
    }

    try {
    const response = await fetch(url, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${currentToken}`
        }
    });

    if (response.status === 204) {
        postsList.innerHTML = '<p>No hay publicaciones disponibles.</p>';
        return;
    }

    const data = await response.json();

    if (response.ok && data) {
        postsList.innerHTML = '';
        if (!data.posts || data.posts.length === 0) {
            postsList.innerHTML = '<p>No hay publicaciones para mostrar.</p>';
        } else {
            data.posts.forEach(post => {
                postsList.innerHTML += createPostCard(post);
            });
            addDynamicListeners();
        }
        currentPage = data.currentPage || 1;
        totalPages = data.totalPages || 1;
        updatePaginationControls();
    } else {
        displayMessage(data.message || 'Error al cargar publicaciones', 'error');
        postsList.innerHTML = '<p>Error al cargar publicaciones.</p>';
    }
} catch (error) {
    console.error('Error:', error);
    displayMessage('Error de conexión al cargar publicaciones', 'error');
    postsList.innerHTML = '<p>Error de conexión al cargar publicaciones.</p>';
}
    if (document.getElementById('postSearchInput')) document.getElementById('postSearchInput').value = '';
}

function updatePaginationControls() {
    if (document.getElementById('currentPageInfo')) document.getElementById('currentPageInfo').textContent = `Página ${currentPage} de ${totalPages}`;
    if (document.getElementById('prevPageButton')) document.getElementById('prevPageButton').style.display = currentPage > 1 ? 'inline-block' : 'none';
    if (document.getElementById('nextPageButton')) document.getElementById('nextPageButton').style.display = currentPage < totalPages ? 'inline-block' : 'none';
}

function changePage(delta) {
    currentPage += delta;
    fetchPosts();
}

function createPostCard(post) {
    const postDate = new Date(post.createdAt).toLocaleDateString();
    const isOwner = currentUserId === post.user;
    const isAdmin = currentUserRole === 'admin';
    let actionsHtml = '';

    if (isOwner || isAdmin) {
        actionsHtml += `
            <button class="edit-post-btn button secondary" data-id="${post._id}">
                <i class="fas fa-edit"></i> Editar
            </button>
            <button class="delete-post-btn button secondary" data-id="${post._id}">
                <i class="fas fa-trash-alt"></i> Eliminar
            </button>
        `;
    }

    // Saber si el usuario ya dio like
    const liked = post.likes && post.likes.includes(currentUserId);

    actionsHtml += `
        <button class="like-post-btn button secondary${liked ? ' liked' : ''}" data-id="${post._id}">
            <i class="fas fa-heart"></i> Me gusta (<span id="likes-count-${post._id}">${post.likes ? post.likes.length : 0}</span>)
        </button>
    `;

    return `
        <div class="post" data-id="${post._id}">
            <div class="post-header">
                <div class="post-user-info">
                    <img src="${post.userAvatar || 'https://via.placeholder'}" 
                         alt="${post.username}" 
                         class="post-user-avatar">
                    <div>
                        <h3>${post.title}</h3>
                        <div class="post-meta">
                            Por: <strong class="user-link" data-userid="${post.user}">${post.username}</strong> el ${postDate}
                        </div>
                    </div>
                </div>
            </div>
            ${post.imageUrl ? `<img src="${post.imageUrl}" alt="${post.title}" class="post-image">` : ''}
            <p>${post.content}</p>
            <div class="post-actions">
                ${actionsHtml}
                <button class="toggle-comments-btn button secondary" data-id="${post._id}">
                    <i class="fas fa-comments"></i> Ver Comentarios
                </button>
            </div>
            <div id="commentsSection-${post._id}" class="comments-section" style="display: none;">
                <h4><i class="fas fa-comment-dots"></i> Comentarios</h4>
                <div id="commentsList-${post._id}" class="comments-list"></div>
                <div class="form-group">
                    <textarea id="commentContent-${post._id}" class="comment-input" placeholder="Escribe un comentario..." rows="2"></textarea>
                    <button class="button primary add-comment-btn" data-id="${post._id}">
                        <i class="fas fa-paper-plane"></i> Comentar
                    </button>
                </div>
            </div>
        </div>
    `;
}


function addDynamicListeners() {
    document.querySelectorAll('.edit-post-btn').forEach(btn => {
        btn.addEventListener('click', () => editPost(btn.dataset.id));
    });
    document.querySelectorAll('.delete-post-btn').forEach(btn => {
        btn.addEventListener('click', () => deletePost(btn.dataset.id));
    });
    document.querySelectorAll('.toggle-comments-btn').forEach(btn => {
        btn.addEventListener('click', () => toggleComments(btn.dataset.id));
    });
    document.querySelectorAll('.add-comment-btn').forEach(btn => {
        btn.addEventListener('click', () => addComment(btn.dataset.id));
    });

    // Agrega listener dinámico:
document.querySelectorAll('.like-post-btn').forEach(btn => {
        btn.addEventListener('click', () => likePost(btn.dataset.id));
    });


      document.querySelectorAll('.user-link').forEach(link => {
        link.addEventListener('click', () => {
            const userId = link.getAttribute('data-userid');
            if (userId) showUserProfile(userId);
        });
    });

    document.addEventListener('DOMContentLoaded', () => {
  const btn = document.getElementById('backToMainFromPublicProfile');
  if (btn) btn.addEventListener('click', showMainAppScreen);
});
}

async function showCreatePostScreen() {
    if (document.getElementById('postFormTitle')) document.getElementById('postFormTitle').textContent = 'Crear Publicación';
    if (document.getElementById('postIdToEdit')) document.getElementById('postIdToEdit').value = '';
    if (document.getElementById('postTitle')) document.getElementById('postTitle').value = '';
    if (document.getElementById('postContent')) document.getElementById('postContent').value = '';
    if (document.getElementById('postImageUrl')) document.getElementById('postImageUrl').value = '';
    showScreen('postFormScreen');
}



async function likePost(postId) {
  try {
    const res = await fetch(`${API_BASE_URL}/posts/like/${postId}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${currentToken}` }
    });
    const data = await res.json();
    displayMessage(data.mensaje, res.ok ? 'success' : 'error');
    if (res.ok && document.getElementById(`likes-count-${postId}`)) {
      document.getElementById(`likes-count-${postId}`).textContent = data.likes;
      // Cambia el estilo del botón
      const btn = document.querySelector(`.like-post-btn[data-id="${postId}"]`);
      if (btn) {
        if (data.liked) {
          btn.classList.add('liked');
        } else {
          btn.classList.remove('liked');
        }
      }
    }
  } catch (e) {
    displayMessage('Error al dar me gusta', 'error');
  }
}
// ...existing code...

async function showUserProfile(userId) {
    if (!userId || userId === 'undefined') {
        displayMessage('ID de usuario no válido', 'error');
        return;
    }

    showScreen('publicProfileScreen');
    try {
        const response = await fetch(`${API_BASE_URL}/profile/id/${userId}`, {
            headers: { 
                'Authorization': `Bearer ${currentToken}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.mensaje || 'Error al cargar perfil');
        }

        const data = await response.json();
        
        // Debug: Verifica la estructura de la respuesta
        console.log('Datos del perfil recibidos:', data);
        
        // Asegúrate de que la estructura coincide con lo que esperas
        const profile = data.profile || data;
        const posts = data.posts || [];
        const isFollowing = data.isFollowing || false;

        // Actualizar UI del perfil
        document.getElementById('publicProfileUsername').textContent = profile.username || 'Usuario';
        document.getElementById('publicProfileBio').textContent = profile.bio || 'No hay biografía';
        document.getElementById('publicProfileAvatar').src = profile.avatarUrl || 'https://via.placeholder.com/150';
        document.getElementById('publicProfileEmail').textContent = profile.email || 'No disponible';
        
        // Estadísticas - usa los virtuals si están disponibles
        document.getElementById('publicProfilePostsCount').textContent = posts.length;
        document.getElementById('publicProfileFollowers').textContent = 
            profile.followersCount || (profile.followers ? profile.followers.length : 0);
        document.getElementById('publicProfileFollowing').textContent = 
            profile.followingCount || (profile.following ? profile.following.length : 0);

        // Botón de seguir
        const followContainer = document.getElementById('publicProfileFollowBtnContainer');
        followContainer.innerHTML = '';
        
        if (userId !== currentUserId) {
            const btn = document.createElement('button');
            btn.id = 'followUserButton';
            btn.className = `button ${isFollowing ? 'secondary' : 'primary'}`;
            btn.innerHTML = `<i class="fas fa-user${isFollowing ? '-minus' : '-plus'}"></i> ${isFollowing ? 'Dejar de seguir' : 'Seguir'}`;
            btn.onclick = () => followUser(userId, isFollowing);
            followContainer.appendChild(btn);
        }

        // Mostrar publicaciones
        const postsList = document.getElementById('publicProfilePostsList');
        postsList.innerHTML = posts.length > 0 
            ? posts.map(post => createPostCard(post)).join('') 
            : '<p class="no-posts">Este usuario no tiene publicaciones aún.</p>';
        
        addDynamicListeners();

    } catch (error) {
        console.error('Error detallado:', error);
        displayMessage(error.message || 'Error al cargar perfil', 'error');
        showMainAppScreen();
    }
}
// Función mejorada para seguir/dejar de seguir
async function followUser(userId, isCurrentlyFollowing) {
    try {
        const response = await fetch(`${API_BASE_URL}/profile/follow/${userId}`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${currentToken}`
            }
        });

        const data = await response.json();
        
        if (!response.ok || !data.success) {
            throw new Error(data.mensaje || 'Error al procesar la solicitud');
        }


        displayMessage(data.mensaje, 'success');

        
        // Actualizar UI
        const btn = document.getElementById('followUserButton');
        if (btn) {
            const newIsFollowing = !isCurrentlyFollowing;
            btn.className = `button ${newIsFollowing ? 'secondary' : 'primary'}`;
            btn.innerHTML = `<i class="fas fa-user${newIsFollowing ? '-minus' : '-plus'}"></i> ${
                newIsFollowing ? 'Dejar de seguir' : 'Seguir'
            }`;
            btn.onclick = () => followUser(userId, newIsFollowing);
            
            // Actualizar contadores
            const followersElement = document.getElementById('publicProfileFollowers');
            if (followersElement && data.followersCount !== undefined) {
                followersElement.textContent = data.followersCount;
            }
        }

    } catch (error) {
        console.error('Error en followUser:', error);
        displayMessage(error.message || 'Error al seguir/dejar de seguir usuario', 'error');
    }
}



async function handlePostSubmit() {
    const postId = document.getElementById('postIdToEdit') ? document.getElementById('postIdToEdit').value : '';
    const title = document.getElementById('postTitle') ? document.getElementById('postTitle').value : '';
    const content = document.getElementById('postContent') ? document.getElementById('postContent').value : '';
    const imageUrl = document.getElementById('postImageUrl') ? document.getElementById('postImageUrl').value : '';
    const method = postId ? 'PUT' : 'POST';
    const url = postId ? `${API_BASE_URL}/posts/_id/${postId}` : `${API_BASE_URL}/posts`;
    const body = {
        title,
        content,
        imageUrl,
        username: currentUsername,
        user: currentUserId
    };
    try {
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${currentToken}`
            },
            body: JSON.stringify(body)
        });
        const data = await response.json();
        if (response.ok) {
            displayMessage(data.mensaje || 'Publicación guardada', 'success');
            showMainAppScreen();
            fetchPosts();
        } else {
            displayMessage(data.mensaje || 'Error al guardar publicación', 'error');
        }
    } catch (error) {
        displayMessage('Error de conexión al guardar publicación', 'error');
    }
}

async function editPost(postId) {
    try {
        const response = await fetch(`${API_BASE_URL}/posts/_id/${postId}`, {
            method: 'GET',
            headers: { 'Authorization': `Bearer ${currentToken}` }
        });
        const data = await response.json();
        if (response.ok) {
            const post = (data.posts && data.posts[0]) || data.post;
            if (document.getElementById('postFormTitle')) document.getElementById('postFormTitle').textContent = 'Editar Publicación';
            if (document.getElementById('postIdToEdit')) document.getElementById('postIdToEdit').value = post._id;
            if (document.getElementById('postTitle')) document.getElementById('postTitle').value = post.title;
            if (document.getElementById('postContent')) document.getElementById('postContent').value = post.content;
            if (document.getElementById('postImageUrl')) document.getElementById('postImageUrl').value = post.imageUrl || '';
            showScreen('postFormScreen');
        } else {
            displayMessage(data.mensaje || 'Error al cargar publicación', 'error');
        }
    } catch (error) {
        displayMessage('Error de conexión al cargar publicación', 'error');
    }
}

async function deletePost(postId) {
    if (!confirm('¿Eliminar esta publicación y sus comentarios?')) return;
    try {
        const response = await fetch(`${API_BASE_URL}/posts/_id/${postId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${currentToken}` }
        });
        const data = await response.json();
        if (response.ok) {
            displayMessage(data.mensaje || 'Publicación eliminada', 'success');
            fetchPosts();
        } else {
            displayMessage(data.mensaje || 'Error al eliminar publicación', 'error');
        }
    } catch (error) {
        displayMessage('Error de conexión al eliminar publicación', 'error');
    }
}

function showMainAppScreen() {
    if (document.getElementById('postSearchInput')) document.getElementById('postSearchInput').value = '';
    currentPage = 1;
    fetchPosts();
    showScreen('mainAppScreen');
}

// --- Comentarios ---

function toggleComments(postId) {
    const commentsSection = document.getElementById(`commentsSection-${postId}`);
    if (commentsSection) {
        if (commentsSection.style.display === 'none') {
            commentsSection.style.display = 'block';
            fetchComments(postId);
        } else {
            commentsSection.style.display = 'none';
        }
    }
}

async function fetchComments(postId) {
    const commentsList = document.getElementById(`commentsList-${postId}`);
    if (!commentsList) return;
    commentsList.innerHTML = '<p>Cargando comentarios...</p>';
    try {
        const response = await fetch(`${API_BASE_URL}/comments/post/${postId}`, {
            method: 'GET',
            headers: { 'Authorization': `Bearer ${currentToken}` }
        });
        const data = await response.json();
        if (response.ok) {
            commentsList.innerHTML = '';
            if (data.comments && data.comments.length === 0) {
                commentsList.innerHTML = '<p>No hay comentarios.</p>';
            } else {
                (data.comments || []).forEach(comment => {
                    commentsList.innerHTML += createCommentCard(comment);
                });
            }
            addCommentDynamicListeners(postId);
        } else {
            displayMessage(data.mensaje || 'Error al cargar comentarios', 'error');
            commentsList.innerHTML = '<p>Error al cargar comentarios.</p>';
        }
    } catch (error) {
        displayMessage('Error de conexión al cargar comentarios', 'error');
        commentsList.innerHTML = '<p>Error de conexión al cargar comentarios.</p>';
    }
}

function createCommentCard(comment) {
    const commentDate = new Date(comment.createdAt).toLocaleDateString();
    const isOwner = currentUserId === comment.user;
    const isAdmin = currentUserRole === 'admin';
    let actionsHtml = '';

    if (isOwner || isAdmin) {
        actionsHtml = `
            <button class="edit-comment-btn button secondary" data-id="${comment._id}" data-content="${encodeURIComponent(comment.content)}">
                <i class="fas fa-edit"></i>
            </button>
            <button class="delete-comment-btn button secondary" data-id="${comment._id}">
                <i class="fas fa-trash-alt"></i>
            </button>
        `;
    }

    return `
        <div class="comment" id="comment-${comment._id}">
            <div class="comment-meta">
                <strong>${comment.username}</strong> el ${commentDate}
            </div>
            <p id="commentContentDisplay-${comment._id}">${comment.content}</p>
            <div class="comment-actions">
                ${actionsHtml}
            </div>
            <div id="editCommentForm-${comment._id}" class="edit-comment-form" style="display: none;">
                <textarea id="editCommentInput-${comment._id}" rows="2">${comment.content}</textarea>
                <div class="form-actions">
                    <button class="button save-comment-btn" data-id="${comment._id}">
                        <i class="fas fa-save"></i> Guardar
                    </button>
                    <button class="button secondary cancel-edit-comment-btn" data-id="${comment._id}">
                        <i class="fas fa-times"></i> Cancelar
                    </button>
                </div>
            </div>
        </div>
    `;
}


function addCommentDynamicListeners(postId) {
    const commentsSection = document.getElementById(`commentsSection-${postId}`);
    if (!commentsSection) return;
    commentsSection.querySelectorAll('.edit-comment-btn').forEach(btn => {
        btn.addEventListener('click', () => editComment(btn.dataset.id, decodeURIComponent(btn.dataset.content)));
    });
    commentsSection.querySelectorAll('.delete-comment-btn').forEach(btn => {
        btn.addEventListener('click', () => deleteComment(btn.dataset.id));
    });
    commentsSection.querySelectorAll('.save-comment-btn').forEach(btn => {
        btn.addEventListener('click', () => saveComment(btn.dataset.id));
    });
    commentsSection.querySelectorAll('.cancel-edit-comment-btn').forEach(btn => {
        btn.addEventListener('click', () => cancelEditComment(btn.dataset.id));
    });
}

async function addComment(postId) {
    const content = document.getElementById(`commentContent-${postId}`) ? document.getElementById(`commentContent-${postId}`).value : '';
    if (!content) return displayMessage('El comentario no puede estar vacío.', 'error');
    try {
        const response = await fetch(`${API_BASE_URL}/comments`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${currentToken}`
            },
            body: JSON.stringify({ content, post: postId, user: currentUserId, username: currentUsername })
        });
        const data = await response.json();
        if (response.ok) {
            displayMessage(data.mensaje || 'Comentario agregado', 'success');
            document.getElementById(`commentContent-${postId}`).value = '';
            fetchComments(postId);
        } else {
            displayMessage(data.mensaje || 'Error al agregar comentario', 'error');
        }
    } catch (error) {
        displayMessage('Error de conexión al agregar comentario', 'error');
    }
}

function editComment(commentId, currentContent) {
    if (document.getElementById(`commentContentDisplay-${commentId}`)) document.getElementById(`commentContentDisplay-${commentId}`).style.display = 'none';
    if (document.getElementById(`editCommentForm-${commentId}`)) document.getElementById(`editCommentForm-${commentId}`).style.display = 'block';
    if (document.getElementById(`editCommentInput-${commentId}`)) document.getElementById(`editCommentInput-${commentId}`).value = currentContent;
}

function cancelEditComment(commentId) {
    if (document.getElementById(`commentContentDisplay-${commentId}`)) document.getElementById(`commentContentDisplay-${commentId}`).style.display = 'block';
    if (document.getElementById(`editCommentForm-${commentId}`)) document.getElementById(`editCommentForm-${commentId}`).style.display = 'none';
}

async function saveComment(commentId) {
    const newContent = document.getElementById(`editCommentInput-${commentId}`) ? document.getElementById(`editCommentInput-${commentId}`).value : '';
    if (!newContent) return displayMessage('El comentario no puede estar vacío.', 'error');
    try {
        const response = await fetch(`${API_BASE_URL}/comments/_id/${commentId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${currentToken}`
            },
            body: JSON.stringify({ content: newContent })
        });
        const data = await response.json();
        if (response.ok) {
            displayMessage(data.mensaje || 'Comentario actualizado', 'success');
            if (document.getElementById(`commentContentDisplay-${commentId}`)) document.getElementById(`commentContentDisplay-${commentId}`).textContent = newContent;
            cancelEditComment(commentId);
        } else {
            displayMessage(data.mensaje || 'Error al actualizar comentario', 'error');
        }
    } catch (error) {
        displayMessage('Error de conexión al actualizar comentario', 'error');
    }
}

async function deleteComment(commentId) {
    if (!confirm('¿Eliminar este comentario?')) return;
    try {
        const response = await fetch(`${API_BASE_URL}/comments/_id/${commentId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${currentToken}` }
        });
        const data = await response.json();
        if (response.ok) {
            displayMessage(data.mensaje || 'Comentario eliminado', 'success');
            const commentElement = document.getElementById(`editCommentForm-${commentId}`) ? document.getElementById(`editCommentForm-${commentId}`).closest('.comment') : null;
            const commentsSection = commentElement ? commentElement.closest('.comments-section') : null;
            const postId = commentsSection ? commentsSection.id.split('-')[1] : null;
            if (postId) fetchComments(postId);
        } else {
            displayMessage(data.mensaje || 'Error al eliminar comentario', 'error');
        }
    } catch (error) {
        displayMessage('Error de conexión al eliminar comentario', 'error');
    }
}

// --- Perfil ---

async function showProfileScreen() {
    showScreen('profileScreen');
    try {
        const response = await fetch(`${API_BASE_URL}/profile/_id/${currentUserId}`, {
            method: 'GET',
            headers: { 'Authorization': `Bearer ${currentToken}` }
        });
        const data = await response.json();
        if (response.ok) {
            const profile = (data.profiles && data.profiles[0]) || data.profile || {};
            if (document.getElementById('profileUsername')) document.getElementById('profileUsername').textContent = profile.username || '';
            if (document.getElementById('profileBio')) document.getElementById('profileBio').textContent = profile.bio || '';
            if (document.getElementById('profileEmail')) document.getElementById('profileEmail').textContent = profile.email || '';
            if (document.getElementById('profileAvatar')) document.getElementById('profileAvatar').src = profile.avatarUrl || '';
            if (document.getElementById('newProfileUsername')) document.getElementById('newProfileUsername').value = profile.username || '';
            if (document.getElementById('newProfileBio')) document.getElementById('newProfileBio').value = profile.bio || '';
            if (document.getElementById('newProfileEmail')) document.getElementById('newProfileEmail').value = profile.email || '';
            if (document.getElementById('newProfileAvatarUrl')) document.getElementById('newProfileAvatarUrl').value = profile.avatarUrl || '';
        } else {
            displayMessage(data.mensaje || 'Error al cargar perfil', 'error');
            handleLogout();
        }
    } catch (error) {
        displayMessage('Error de conexión al cargar perfil', 'error');
        handleLogout();
    }
}

async function updateProfile() {
    const newUsername = document.getElementById('newProfileUsername') ? document.getElementById('newProfileUsername').value : '';
    const newBio = document.getElementById('newProfileBio') ? document.getElementById('newProfileBio').value : '';
    const newEmail = document.getElementById('newProfileEmail') ? document.getElementById('newProfileEmail').value : '';
    const newAvatarUrl = document.getElementById('newProfileAvatarUrl') ? document.getElementById('newProfileAvatarUrl').value : '';
    try {
        const response = await fetch(`${API_BASE_URL}/profile/_id/${currentUserId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${currentToken}`
            },
            body: JSON.stringify({ username: newUsername, bio: newBio, avatarUrl: newAvatarUrl })
        });
        const data = await response.json();
        if (response.ok) {
            displayMessage(data.mensaje || 'Perfil actualizado', 'success');
            if (newUsername && newUsername !== currentUsername) {
                localStorage.setItem('username', newUsername);
                currentUsername = newUsername;
            }
            showProfileScreen();
        } else {
            displayMessage(data.mensaje || 'Error al actualizar perfil', 'error');
        }
    } catch (error) {
        displayMessage('Error de conexión al actualizar perfil', 'error');
    }           
}