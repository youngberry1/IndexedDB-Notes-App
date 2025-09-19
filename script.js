//=== DOM ELEMENTS ===
const form = document.getElementById('noteForm');
const noteTitle = document.getElementById('noteTitle');
const noteContent = document.getElementById('noteContent');
const noteList = document.getElementById('notesList');
const emptyMsg = document.querySelector('.empty-msg');

//=== DATABASE SETUP ===
let db;

const request = indexedDB.open('notesDB', 1);

request.onupgradeneeded = (event) => {
  const database = event.target.result;
  database.createObjectStore('notes', { keyPath: 'id', autoIncrement: true });
};

request.onsuccess = (event) => {
  db = event.target.result;
  renderNotes();
};

request.onerror = (event) => {
  console.error('Database error:', event.target.error);
  emptyMsg.textContent = 'Error fetching database';
  emptyMsg.style.color = 'red';
  emptyMsg.style.display = 'block';
};

//=== EVENT HANDLERS ===
function handleFormSubmit(event) {
  event.preventDefault();

  const title = noteTitle.value.trim();
  const content = noteContent.value.trim();

  if (!title || !content) {
    alert('Please enter both a title and some content for your note.');
    return;
  }

  const transaction = db.transaction('notes', 'readwrite');
  const store = transaction.objectStore('notes');

  const addRequest = store.add({
    title,
    content,
    timestamp: Date.now()
  });

  addRequest.onsuccess = () => {
    form.reset();
    renderNotes();
  };

  addRequest.onerror = () => {
    console.error('Error adding note:', addRequest.error);
  };
}

//=== RENDER NOTES ===
function renderNotes() {
  const transaction = db.transaction('notes', 'readonly');
  const store = transaction.objectStore('notes');

  const request = store.getAll();

  request.onsuccess = () => {
    const notes = request.result; // must be inside onsuccess
    console.log('Notes fetched:', notes.length);

    // Sort notes by newest first
    notes.sort((a, b) => b.timestamp - a.timestamp);

    // Clear previous notes
    noteList.innerHTML = '';

    if (notes.length === 0) {
      emptyMsg.style.display = 'block';
    } else {
      emptyMsg.style.display = 'none';

      notes.forEach((note) => {
        const card = document.createElement('div');
        card.className = 'note-card';

        // Note title
        const titleEl = document.createElement('h3');
        titleEl.textContent = note.title;

        // Note content
        const contentEl = document.createElement('p');
        contentEl.textContent = note.content;

        // Timestamp
        const dateEl = document.createElement('small');
        dateEl.textContent = new Date(note.timestamp).toLocaleString();

        // Delete button
        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = 'Delete';
        deleteBtn.addEventListener('click', () => deleteNote(note.id));

        // Append elements to card
        card.appendChild(titleEl);
        card.appendChild(contentEl);
        card.appendChild(dateEl);
        card.appendChild(deleteBtn);

        // Append card to noteList
        noteList.appendChild(card);
      });
    }
  };

  request.onerror = () => {
    console.error('Error fetching notes:', request.error);
  };
}

//=== DELETE NOTE ===
function deleteNote(id) {
  const transaction = db.transaction('notes', 'readwrite');
  const store = transaction.objectStore('notes');

  const deleteRequest = store.delete(id);

  deleteRequest.onsuccess = () => {
    renderNotes();
  };

  deleteRequest.onerror = () => {
    console.error('Error deleting note:', deleteRequest.error);
  };
}



//=== HANDLE KEYDOWN ===
function handleKeydown(e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    form.requestSubmit();
  }
}


noteTitle.addEventListener('keydown', handleKeydown);
noteContent.addEventListener('keydown', handleKeydown);

//=== EVENT LISTENERS ===
form.addEventListener('submit', handleFormSubmit);
