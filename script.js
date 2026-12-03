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

function clearFieldError(inputEl, errorEl) {
    if (inputEl) inputEl.classList.remove('input-error');
    if (errorEl) errorEl.textContent = '';
}

function setFieldError(inputEl, errorEl, message) {
    if (inputEl) inputEl.classList.add('input-error');
    if (errorEl) errorEl.textContent = message;
}

function handleBookSubmit(event) {
    event.preventDefault();

    const titleInput = document.getElementById('book-title');
    const authorInput = document.getElementById('book-author');
    const genreInput = document.getElementById('book-genre');
    const statusInput = document.getElementById('book-status');
    const dateInput = document.getElementById('book-date');
    const colorInput = document.getElementById('book-color');
    const confirmInput = document.getElementById('book-confirm');
    const formatChecked = document.querySelector('input[name="book-format"]:checked');
    const formatGroup = document.getElementById('format-group');

    const errTitle = document.getElementById('err-title');
    const errAuthor = document.getElementById('err-author');
    const errGenre = document.getElementById('err-genre');
    const errDate = document.getElementById('err-date');
    const errFormat = document.getElementById('err-format');
    const errConfirm = document.getElementById('err-confirm');

    clearFieldError(titleInput, errTitle);
    clearFieldError(authorInput, errAuthor);
    clearFieldError(genreInput, errGenre);
    clearFieldError(dateInput, errDate);
    clearFieldError(formatGroup, errFormat);
    clearFieldError(confirmInput, errConfirm);

    let isValid = true;

    const title = titleInput ? titleInput.value.trim() : '';
    const author = authorInput ? authorInput.value.trim() : '';
    const genre = genreInput ? genreInput.value.trim() : '';
    const status = statusInput ? statusInput.value : 'To read';
    const date = dateInput ? dateInput.value : '';
    const color = colorInput ? colorInput.value : '#fcc7bb';
    const format = formatChecked ? formatChecked.value : '';
    const confirmed = confirmInput ? confirmInput.checked : false;

    if (!title) {
        setFieldError(titleInput, errTitle, 'Book title is required.');
        isValid = false;
    } else if (title.length < 2) {
        setFieldError(titleInput, errTitle, 'The title must be at least 2 characters long.');
        isValid = false;
    }

    if (!author) {
        setFieldError(authorInput, errAuthor, 'Author is required.');
        isValid = false;
    }

    if (!genre) {
        setFieldError(genreInput, errGenre, 'Genre is required.');
        isValid = false;
    }

    if (!date) {
        setFieldError(dateInput, errDate, 'Please select a valid date.');
        isValid = false;
    }

    if (!format) {
        setFieldError(formatGroup, errFormat, 'Please select the book format.');
        isValid = false;
    }

    if (!confirmed) {
        setFieldError(confirmInput, errConfirm, 'You must tick the confirmation to save.');
        isValid = false;
    }

    if (!isValid) {
        return;
    }

    books.push({ title, author, genre, status, date, color, format });
    localStorage.setItem('myBooks', JSON.stringify(books));
    window.location.href = 'library.html';
}

function cycleBookStatus(index) {
    const order = ['To read', 'In progress', 'Finished'];
    const current = books[index].status || 'To read';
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

function editBookDetails(index) {
    const book = books[index];
    if (!book) return;

    const currentGenre = book.genre || '';
    const currentDate = book.date || '';

    const newGenre = prompt('Enter the new genre:', currentGenre);
    if (newGenre === null) return;

    const newDate = prompt('Enter the new date (YYYY-MM-DD):', currentDate);
    if (newDate === null) return;

    const trimmedGenre = newGenre.trim();
    const trimmedDate = newDate.trim();

    if (trimmedGenre) {
        book.genre = trimmedGenre;
    }
    book.date = trimmedDate;

    localStorage.setItem('myBooks', JSON.stringify(books));
    renderBooks();
    renderStats();
}

function renderBooks() {
    const listContainer = document.getElementById('book-list');
    const tableBody = document.getElementById('books-table-body');
    const filterSelect = document.getElementById('status-filter');
    if (!listContainer && !tableBody) return;

    const selectedStatus = filterSelect ? filterSelect.value : 'ALL';

    const filteredBooks = books
        .map((book, index) => ({ ...book, originalIndex: index }))
        .filter(book => {
            const bookStatus = book.status || 'To read';
            return selectedStatus === 'ALL' || bookStatus === selectedStatus;
        });

    if (listContainer) {
        if (filteredBooks.length === 0) {
            listContainer.innerHTML = '<p class="empty-msg">No books match the filter.</p>';
        } else {
            listContainer.innerHTML = filteredBooks.map(book => {
                const status = book.status || 'To read';
                const genre = book.genre || 'Unknown genre';
                const color = book.color || '#fcc7bb';
                const format = book.format || '-';
                const date = book.date || '-';
                return `
                    <div class="book-card" style="border-left: 6px solid ${escapeHtml(color)};">
                        <div class="book-info">
                            <strong>${escapeHtml(book.title)}</strong>
                            <span>${escapeHtml(book.author)} &bull; <em>${escapeHtml(genre)}</em> &bull; ${escapeHtml(format)} (${escapeHtml(date)})</span>
                            <span class="book-status" onclick="cycleBookStatus(${book.originalIndex})" title="Click to change the status">
                                Status: ${escapeHtml(status)}
                            </span>
                        </div>
                        <div style="display: flex; gap: 6px;">
                            <button type="button" class="btn-delete" onclick="openEditPanel(${book.originalIndex})" title="Edit date and genre">&#9998;</button>
                            <button type="button" class="btn-delete" onclick="deleteBook(${book.originalIndex})" title="Delete">&#10005;</button>
                        </div>
                    </div>
                `;
            }).join('');
        }
    }

    if (tableBody) {
        if (filteredBooks.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="7" style="text-align:center;">No books to display.</td></tr>';
        } else {
            tableBody.innerHTML = filteredBooks.map(book => {
                const status = book.status || 'To read';
                const genre = book.genre || 'Unknown genre';
                const format = book.format || '-';
                const date = book.date || '-';
                const color = book.color || '#fcc7bb';
                return `
                    <tr>
                        <td><span class="color-dot" style="background-color:${escapeHtml(color)};"></span>${escapeHtml(book.title)}</td>
                        <td>${escapeHtml(book.author)}</td>
                        <td>${escapeHtml(genre)}</td>
                        <td>${escapeHtml(format)}</td>
                        <td>${escapeHtml(date)}</td>
                        <td>${escapeHtml(status)}</td>
                        <td>
                            <button type="button" class="btn-delete" onclick="openEditPanel(${book.originalIndex})" title="Edit">&#9998;</button>
                            <button type="button" class="btn-delete" onclick="deleteBook(${book.originalIndex})" title="Delete">&#10005;</button>
                        </td>
                    </tr>
                `;
            }).join('');
        }
    }
}

function renderStats() {
    const statsBody = document.getElementById('stats-table-body');
    if (!statsBody) return;

    const total = books.length;
    const toRead = books.filter(b => (b.status || 'To read') === 'To read').length;
    const reading = books.filter(b => b.status === 'In progress').length;
    const finished = books.filter(b => b.status === 'Finished').length;

    statsBody.innerHTML = `
        <tr><td>Total books</td><td>${total}</td></tr>
        <tr><td>To read</td><td>${toRead}</td></tr>
        <tr><td>In progress</td><td>${reading}</td></tr>
        <tr><td>Finished</td><td>${finished}</td></tr>
    `;
}
function openEditPanel(index) {
    const book = books[index];
    if (!book) return;

    const panel = document.getElementById('edit-book-panel');
    const header = document.getElementById('edit-book-header');
    const indexInput = document.getElementById('edit-book-index');
    const genreInput = document.getElementById('edit-book-genre');
    const dateInput = document.getElementById('edit-book-date');
    const formatGroup = document.getElementById('edit-format-group');
    const formatRadios = document.querySelectorAll('input[name="edit-book-format"]');

    clearFieldError(genreInput, document.getElementById('err-edit-genre'));
    clearFieldError(dateInput, document.getElementById('err-edit-date'));
    clearFieldError(formatGroup, document.getElementById('err-edit-format'));

    indexInput.value = index;
    header.textContent = `${book.title} — ${book.author}`;
    genreInput.value = book.genre || '';
    dateInput.value = book.date || '';

    formatRadios.forEach(radio => {
        radio.checked = (radio.value === book.format);
    });

    panel.style.display = 'block';
    panel.scrollIntoView({ behavior: 'smooth' });
}

function saveEditedBook(event) {
    event.preventDefault();

    const index = parseInt(document.getElementById('edit-book-index').value, 10);
    const genreInput = document.getElementById('edit-book-genre');
    const dateInput = document.getElementById('edit-book-date');
    const formatGroup = document.getElementById('edit-format-group');
    const formatChecked = document.querySelector('input[name="edit-book-format"]:checked');

    const errGenre = document.getElementById('err-edit-genre');
    const errDate = document.getElementById('err-edit-date');
    const errFormat = document.getElementById('err-edit-format');

    clearFieldError(genreInput, errGenre);
    clearFieldError(dateInput, errDate);
    clearFieldError(formatGroup, errFormat);

    const genre = genreInput.value.trim();
    const date = dateInput.value;
    const format = formatChecked ? formatChecked.value : '';
    let isValid = true;

    if (!genre) {
        setFieldError(genreInput, errGenre, 'Genre is required.');
        isValid = false;
    }

    if (!date) {
        setFieldError(dateInput, errDate, 'Please select a valid date.');
        isValid = false;
    }

    if (!format) {
        setFieldError(formatGroup, errFormat, 'Please select the book format.');
        isValid = false;
    }

    if (!isValid || isNaN(index) || !books[index]) return;

    books[index].genre = genre;
    books[index].date = date;
    books[index].format = format;

    localStorage.setItem('myBooks', JSON.stringify(books));
    closeEditPanel();
    renderBooks();
    renderStats();
}

function closeEditPanel() {
    const panel = document.getElementById('edit-book-panel');
    if (panel) panel.style.display = 'none';
}

function saveEditedBook(event) {
    event.preventDefault();

    const index = parseInt(document.getElementById('edit-book-index').value, 10);
    const genreInput = document.getElementById('edit-book-genre');
    const dateInput = document.getElementById('edit-book-date');
    const formatGroup = document.getElementById('edit-format-group');
    const formatChecked = document.querySelector('input[name="edit-book-format"]:checked');

    const errGenre = document.getElementById('err-edit-genre');
    const errDate = document.getElementById('err-edit-date');
    const errFormat = document.getElementById('err-edit-format');

    clearFieldError(genreInput, errGenre);
    clearFieldError(dateInput, errDate);
    clearFieldError(formatGroup, errFormat);

    if (isNaN(index) || !books[index]) return;

    const genre = genreInput.value.trim();
    const date = dateInput.value;
    const format = formatChecked ? formatChecked.value : '';
    let isValid = true;

    if (!genre) {
        setFieldError(genreInput, errGenre, 'Genre is required.');
        isValid = false;
    }

    if (!format) {
        setFieldError(formatGroup, errFormat, 'Please select the book format.');
        isValid = false;
    }

    if (!isValid) return;

    books[index].genre = genre;
    if (date) {
        books[index].date = date;
    }
    books[index].format = format;

    localStorage.setItem('myBooks', JSON.stringify(books));
    closeEditPanel();
    renderBooks();
    renderStats();
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

document.addEventListener('DOMContentLoaded', () => {
    renderBooks();
    renderStats();
});