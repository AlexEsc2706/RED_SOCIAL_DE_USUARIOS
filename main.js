// --- CONFIGURACIÓN DE ESTILOS GLOBALES ---
const body = document.body;
body.style.fontFamily = "'Segoe UI', Roboto, Arial, sans-serif";
body.style.margin = "0";
body.style.backgroundColor = "#f0f2f5";

// Header de la Red Social
const header = document.createElement('header');
header.innerHTML = '<h1 style="margin:0; font-size: 1.5rem;">RED SOCIAL DE USUARIOS</h1>';
header.style.cssText = "background-color: #003566; color: white; padding: 15px; text-align: center; box-shadow: 0 2px 5px rgba(0,0,0,0.1); position: sticky; top: 0; z-index: 1000;";
document.body.prepend(header);

const cardsContainer = document.querySelector('.cards-container');
cardsContainer.style.cssText = "display: flex; flex-wrap: wrap; justify-content: center; gap: 20px; padding: 20px;";

function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, m => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[m]);
}

fetch('https://jsonplaceholder.typicode.com/users')
    .then(response => response.json())
    .then(users => {
        users.forEach(user => {
            const card = document.createElement('div');
            card.style.cssText = "background: white; width: 350px; border-radius: 12px; border: 1px solid #dddfe2; box-shadow: 0 2px 4px rgba(0,0,0,0.08); overflow: hidden; cursor: pointer; transition: transform 0.2s;";
            
            // Efecto de elevación al pasar el mouse
            card.onmouseenter = () => card.style.transform = "scale(1.02)";
            card.onmouseleave = () => card.style.transform = "scale(1)";

            // 1. NAME e ID (Header)
            const cardHeader = document.createElement('div');
            cardHeader.style.cssText = "background: #e7f3ff; padding: 15px; border-bottom: 1px solid #cfe2f3;";
            cardHeader.innerHTML = `
                <h2 style="margin:0; color: #003566; font-size: 1.2rem;">${user.name}</h2>
                <span style="font-size: 0.8rem; color: #0077b6;">User ID: ${user.id}</span>
            `;

            // CUERPO (Resto de los datos solicitados)
            const cardBody = document.createElement('div');
            cardBody.style.padding = "15px";
            cardBody.style.fontSize = "0.9rem";
            cardBody.style.color = "#444";
            
            // 2. USERNAME, 3. EMAIL, 4. ADDRESS, 5. PHONE, 6. WEBSITE, 7. COMPANY
            cardBody.innerHTML = `
                <p style="margin: 8px 0;"><strong>👤 Username:</strong> ${user.username}</p>
                <p style="margin: 8px 0;"><strong>📧 Email:</strong> ${user.email}</p>
                <p style="margin: 8px 0;"><strong>📞 Phone:</strong> ${user.phone}</p>
                <p style="margin: 8px 0;"><strong>🌐 Website:</strong> ${user.website}</p>
                <p style="margin: 8px 0;"><strong>📍 Address:</strong> ${user.address.street}, ${user.address.suite}, ${user.address.city}, ${user.address.zipcode}</p>
                <p style="margin: 8px 0;"><strong>🏢 Company:</strong> ${user.company.name}</p>
            `;

            const details = document.createElement('div');
            details.style.cssText = "display: none; background: #f7f9fc; padding: 10px; border-top: 1px solid #dddfe2;";

            card.appendChild(cardHeader);
            card.appendChild(cardBody);
            card.appendChild(details);
            cardsContainer.appendChild(card);

            // Manejador de Clic para Posts y Comentarios
            card.addEventListener('click', async () => {
                if (details.style.display === 'none') {
                    details.style.display = 'block';
                    if (details.dataset.loaded === 'true') return;
                    
                    details.innerHTML = '<p style="text-align:center; font-size:0.8rem;">Cargando posts...</p>';
                    
                    try {
                        const postsResp = await fetch(`https://jsonplaceholder.typicode.com/posts?userId=${user.id}`);
                        const posts = await postsResp.json();
                        details.innerHTML = '<p style="font-weight:bold; color:#003566; margin-bottom:10px;">Publicaciones:</p>';

                        posts.forEach(post => {
                            const postDiv = document.createElement('div');
                            postDiv.style.cssText = "background: white; border: 1px solid #e1e4e8; padding: 10px; margin-bottom: 8px; border-radius: 8px;";
                            postDiv.innerHTML = `
                                <h4 style="margin:0 0 5px 0; font-size:0.9rem; color:#0077b6;">${post.title}</h4>
                                <p style="margin:0; font-size:0.8rem;">${post.body}</p>
                                <button class="comm-btn" style="margin-top:8px; background:none; border:none; color:#1877f2; cursor:pointer; font-size:0.75rem; padding:0; font-weight:bold;">Ver comentarios</button>
                                <div class="comm-list" style="display:none; margin-top:10px; padding-left:10px; border-left:2px solid #0077b6;"></div>
                            `;

                            const btn = postDiv.querySelector('.comm-btn');
                            const commList = postDiv.querySelector('.comm-list');

                            btn.onclick = async (e) => {
                                e.stopPropagation();
                                if (commList.style.display === 'none') {
                                    commList.style.display = 'block';
                                    btn.textContent = 'Ocultar comentarios';
                                    if (commList.dataset.loaded) return;

                                    const commResp = await fetch(`https://jsonplaceholder.typicode.com/comments?postId=${post.id}`);
                                    const comments = await commResp.json();
                                    commList.innerHTML = comments.map(c => `
                                        <div style="margin-bottom:8px; border-bottom:1px solid #f0f0f0;">
                                            <p style="margin:0; font-size:0.7rem; font-weight:bold;">${escapeHtml(c.email)}</p>
                                            <p style="margin:0; font-size:0.7rem; color:#555;">${escapeHtml(c.body)}</p>
                                        </div>
                                    `).join('');
                                    commList.dataset.loaded = 'true';
                                } else {
                                    commList.style.display = 'none';
                                    btn.textContent = 'Ver comentarios';
                                }
                            };
                            details.appendChild(postDiv);
                        });
                        details.dataset.loaded = 'true';
                    } catch (err) {
                        details.innerHTML = '<p>Error al cargar posts.</p>';
                    }
                } else {
                    details.style.display = 'none';
                }
            });
        });
    });