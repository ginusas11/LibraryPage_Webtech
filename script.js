
let books = JSON.parse(localStorage.getItem('myBooks')) || [];

function showView(viewId, clickedBtn = null) {
    const views = document.querySelectorAll('.view');
    views.forEach(view => {
        view.style.display = 'none';
    });

    const targetView = document.getElementById(viewId);
    if (targetView) {
        targetView.style.display = 'block';
    }

    if (viewId === 'library-view') {
        renderBooks();
    }

    const navButtons = document.querySelectorAll('.nav-btn');
    navButtons.forEach(btn => btn.classList.remove('active'));

    if (clickedBtn) {
        clickedBtn.classList.add('active');
    } else {
        const matchingBtn = Array.from(navButtons).find(btn =>
            btn.getAttribute('onclick')?.includes(`'${viewId}'`)
        );
        if (matchingBtn) {
            matchingBtn.classList.add('active');
        }
    }
}

function addBook() {
    const titleInput = document.getElementById('book-title');
    const authorInput = document.getElementById('book-author');
    const genreInput = document.getElementById('book-genre');
    const statusInput = document.getElementById('book-status');

    const title = titleInput.value.trim();
    const author = authorInput.value.trim();
    const genre = genreInput.value.trim() || 'Ismeretlen műfaj';
    const status = statusInput.value;

    if (!title || !author) {
        alert('Kérlek, add meg a könyv címét és a szerzőjét is!');
        return;
    }

    books.push({ title, author, genre, status });
    localStorage.setItem('myBooks', JSON.stringify(books));

    titleInput.value = '';
    authorInput.value = '';
    genreInput.value = '';
    statusInput.value = 'Olvasandó';

    showView('library-view');
}

function cycleBookStatus(index) {
    const order = ['Olvasandó', 'Folyamatban', 'Elolvasva'];
    const current = books[index].status || 'Olvasandó';
    const nextIndex = (order.indexOf(current) + 1) % order.length;
    books[index].status = order[nextIndex];
    localStorage.setItem('myBooks', JSON.stringify(books));
    renderBooks();
}

function deleteBook(index) {
    books.splice(index, 1);
    localStorage.setItem('myBooks', JSON.stringify(books));
    renderBooks();
}

function renderBooks() {
    const listContainer = document.getElementById('book-list');
    const filterSelect = document.getElementById('status-filter');
    if (!listContainer) return;

    const selectedStatus = filterSelect ? filterSelect.value : 'ALL';

    const filteredBooks = books
        .map((book, index) => ({ ...book, originalIndex: index }))
        .filter(book => {
            const bookStatus = book.status || 'Olvasandó';
            return selectedStatus === 'ALL' || bookStatus === selectedStatus;
        });

    if (filteredBooks.length === 0) {
        listContainer.innerHTML = '<p class="empty-msg">Nincs a szűrésnek megfelelő könyv.</p>';
        return;
    }

    listContainer.innerHTML = filteredBooks.map(book => {
        const status = book.status || 'Olvasandó';
        const genre = book.genre || 'Ismeretlen műfaj';
        return `
            <div class="book-card">
                <div class="book-info">
                    <strong>${escapeHtml(book.title)}</strong>
                    <span>${escapeHtml(book.author)} &bull; <em>${escapeHtml(genre)}</em></span>
                    <span class="book-status" onclick="cycleBookStatus(${book.originalIndex})" title="Kattints a státusz váltásához">
                        Státusz: ${escapeHtml(status)}
                    </span>
                </div>
                <button type="button" class="btn-delete" onclick="deleteBook(${book.originalIndex})" title="Törlés">&#10005;</button>
            </div>
        `;
    }).join('');
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

document.addEventListener('DOMContentLoaded', renderBooks);