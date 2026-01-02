document.addEventListener('DOMContentLoaded', function () {
    loadCV();
    loadComments();
    attachCommentHandler();
});

function loadCV() {
  fetch('api/cv.php')
    .then(function (r) { return r.ok ? r.json() : Promise.reject('Error CV'); })
    .then(function (data) {
        renderAll(data || {});
    })
    .catch(function (err) {
        console.error(err);
        renderAll({});
    });
}

function renderAll(data) {
    var heroName = document.getElementById('heroName');
    var heroRole = document.getElementById('heroRole');
    if (heroName) heroName.textContent = data.name || 'Nombre Apellido';
    if (heroRole) heroRole.textContent = data.title || 'Título';

    var aboutList = document.getElementById('aboutList');
    if (aboutList) {
        aboutList.innerHTML = '';
        var about = (data.about || '').split(/\n+/).map(function(s){ return s.trim(); }).filter(Boolean);
        if (about.length === 0) about = ['Me gusta diseñar interfaces claras.'];
        about.forEach(function(item){
        var li = document.createElement('li');
        li.textContent = item;
        aboutList.appendChild(li);
        });
    }

  renderContacts(data.contacts || []);

    var summaryList = document.getElementById('summaryList');
    if (summaryList) {
        summaryList.innerHTML = '';
        var materias = (data.summary && Array.isArray(data.summary.approved_courses)) ? data.summary.approved_courses : [];
        if (materias.length === 0) materias = ['No hay materias registradas.'];
        materias.forEach(function(m){
            var li = document.createElement('li');
            li.textContent = m;
            summaryList.appendChild(li);
        });
    }

    var summaryListCopy = document.getElementById('summaryListCopy');
    if (summaryListCopy) {
        summaryListCopy.innerHTML = '';
        var custom = (data.custom_section && Array.isArray(data.custom_section.items)) ? data.custom_section.items : [];
        if (custom.length === 0) custom = ['No hay elementos en la sección adicional.'];
        custom.forEach(function(it){
        var li = document.createElement('li');
        li.textContent = it;
        summaryListCopy.appendChild(li);
        });
    }

    var educationSide = document.getElementById('educationSide');
    if (educationSide) {
        educationSide.innerHTML = '';
        var edu = data.education || [];
        if (edu.length === 0) {
            educationSide.textContent = 'No hay educación registrada.';
        } else {
            edu.forEach(function(e){
            var div = document.createElement('div');
            div.innerHTML = '<strong>' + escapeHtml(e.degree || e.school || '') + '</strong>' + '<div style="font-size:.9rem;color:#666">' + escapeHtml(e.school || '') + ' ' + escapeHtml(e.year || '') + '</div>';
            educationSide.appendChild(div);
        });
        }
    }

    var skillsEl = document.getElementById('skills');
    if (skillsEl) {
        skillsEl.innerHTML = '';
        var skills = data.working_skills || [];
        if (skills.length === 0) {
            skillsEl.textContent = 'No hay habilidades registradas.';
        } else {
            skills.forEach(function(s){
            var row = document.createElement('div');
            row.className = 'skill-row';
            row.innerHTML = '<strong>' + escapeHtml(s.name || '') + '</strong>' + '<div class="skill-bar"><i style="width:' + (s.level || 0) + '%"></i></div>';
            skillsEl.appendChild(row);
        });
        }
    }

    for (var i = 0; i < 3; i++) {
        var noteEl = document.getElementById('skillNote' + i);
        if (!noteEl) continue;
        var notes = Array.isArray(data.skills_note) ? data.skills_note : [];
        noteEl.textContent = notes[i] || '';
    }
}

function renderContacts(list) {
    var container = document.getElementById('contactsContainer');
    if (!container) return;
    container.innerHTML = '';
    if (!Array.isArray(list) || list.length === 0) {
        container.textContent = 'No hay contactos registrados.';
        return;
    }

    list.forEach(function(c){
        var a = document.createElement('a');
        a.className = 'contact-item';
        var raw = (c.value || '').trim();

        if (/^https?:\/\//i.test(raw) || raw.indexOf('linkedin.com') !== -1 || raw.indexOf('github.com') !== -1) {
        a.href = raw.indexOf('http') === 0 ? raw : 'https://' + raw;
        a.target = '_blank';
        a.rel = 'noopener';
        } else if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw)) {
            a.href = 'mailto:' + raw;
        } else if (/^\+?[0-9\s\-().]{6,}$/.test(raw)) {
            a.href = 'tel:' + raw.replace(/\s+/g,'');
        } else {
            a.href = '#';
        }

        var icon = document.createElement('div');
        icon.className = 'ci-icon';
        if (c.photo) {
            icon.innerHTML = '<img src="' + escapeHtml(c.photo) + '" alt="' + escapeHtml(c.label || '') + '">';
        } else {
            icon.textContent = (c.label || '').slice(0,2).toUpperCase();
        }

        var meta = document.createElement('div');
        meta.className = 'contact-meta';
        meta.innerHTML = '<div class="label">' + escapeHtml(c.label || '') + '</div>' + '<div class="value">' + escapeHtml(raw.replace(/^https?:\/\//, '').replace(/\/$/, '')) + '</div>';

        a.appendChild(icon);
        a.appendChild(meta);
        container.appendChild(a);
    });
}

function loadComments() {
    fetch('api/comments.php')
    .then(function(r){ return r.ok ? r.json() : Promise.reject('Error comentarios'); })
    .then(function(list){ renderComments(list); })
    .catch(function(err){
        console.error(err);
        var s = document.getElementById('commentsStatus');
        if (s) s.textContent = 'No se pudieron cargar comentarios';
    });
}

function renderComments(list) {
    var container = document.getElementById('commentsList');
    var status = document.getElementById('commentsStatus');
    if (!container) return;
    container.innerHTML = '';
    if (!Array.isArray(list) || list.length === 0) {
        if (status) status.textContent = 'No hay comentarios';
        return;
    }
    if (status) status.textContent = '';
    list.forEach(function(c){
        var d = document.createElement('div');
        d.className = 'card';
        d.style.padding = '10px';
        d.style.marginBottom = '8px';
        d.style.borderRadius = '8px';
        d.innerHTML = '<strong>' + escapeHtml(c.name || 'Anónimo') + '</strong>' + '<div style="font-size:.9rem;color:#666">' + (c.created_at ? new Date(c.created_at).toLocaleString() : '') + '</div>' + '<p>' + escapeHtml(c.text || '') + '</p>';
        container.appendChild(d);
    });
}

function attachCommentHandler() {
    var form = document.getElementById('commentForm');
    if (!form) return;
    form.addEventListener('submit', function(e){
        e.preventDefault();
        var textEl = document.getElementById('commentText');
        var nameEl = document.getElementById('commentName');
        var text = textEl ? textEl.value.trim() : '';
        var name = nameEl ? nameEl.value.trim() : '';
        if (!text) { alert('Escribe un comentario'); return; }

        fetch('api/comments.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: name, text: text })
        })
        .then(function(r){ return r.ok ? r.json() : Promise.reject('Error al enviar'); })
        .then(function(){
        if (form) form.reset();
        loadComments();
        })
        .catch(function(err){
            console.error(err);
        alert('Error al enviar comentario');
        });
    });
}

function escapeHtml(s) {
    if (!s && s !== 0) return '';
    return String(s).replace(/[&<>"']/g, function(c){
        return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]);
    });
}

