document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const todoForm = document.getElementById('todo-form');
    const todoInput = document.getElementById('todo-input');
    const todoList = document.getElementById('todo-list');
    const emptyState = document.getElementById('empty-state');
    const itemsLeft = document.getElementById('items-left');
    const clearCompletedBtn = document.getElementById('clear-completed');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const dateDisplay = document.getElementById('date-display');

    // App State
    let todos = JSON.parse(localStorage.getItem('todos')) || [];
    let currentFilter = 'all';

    // Set Date
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    dateDisplay.textContent = new Date().toLocaleDateString('en-US', options);

    // Initial Render
    renderTodos();

    // Event Listeners
    todoForm.addEventListener('submit', addTodo);
    todoList.addEventListener('click', handleTodoClick);
    clearCompletedBtn.addEventListener('click', clearCompleted);
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active styling
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Set filter and render
            currentFilter = btn.dataset.filter;
            renderTodos();
        });
    });

    // Functions
    function addTodo(e) {
        e.preventDefault();
        
        const text = todoInput.value.trim();
        if (text === '') return;

        const newTodo = {
            id: Date.now(),
            text,
            completed: false
        };

        todos.push(newTodo);
        saveTodos();
        todoInput.value = '';
        
        renderTodos();
    }

    function handleTodoClick(e) {
        // Handle Delete
        if (e.target.closest('.delete-btn')) {
            const li = e.target.closest('li');
            const id = Number(li.dataset.id);
            
            // Add fade out animation class
            li.style.animation = 'fadeOut 0.3s ease-out forwards';
            
            setTimeout(() => {
                todos = todos.filter(todo => todo.id !== id);
                saveTodos();
                renderTodos();
            }, 300);
        }
        
        // Handle Toggle Complete
        if (e.target.closest('.checkbox-wrapper input')) {
            const li = e.target.closest('li');
            const id = Number(li.dataset.id);
            const checkbox = e.target.closest('input');
            
            todos = todos.map(todo => {
                if (todo.id === id) {
                    return { ...todo, completed: checkbox.checked };
                }
                return todo;
            });
            
            saveTodos();
            renderTodos();
        }
    }

    function clearCompleted() {
        todos = todos.filter(todo => !todo.completed);
        saveTodos();
        renderTodos();
    }

    function saveTodos() {
        localStorage.setItem('todos', JSON.stringify(todos));
    }

    function renderTodos() {
        todoList.innerHTML = '';
        
        let filteredTodos = todos;
        if (currentFilter === 'active') {
            filteredTodos = todos.filter(t => !t.completed);
        } else if (currentFilter === 'completed') {
            filteredTodos = todos.filter(t => t.completed);
        }

        // Toggle empty state
        if (filteredTodos.length === 0) {
            emptyState.classList.remove('hidden');
        } else {
            emptyState.classList.add('hidden');
        }

        // Render items
        filteredTodos.forEach(todo => {
            const li = document.createElement('li');
            li.dataset.id = todo.id;
            if (todo.completed) {
                li.classList.add('completed');
            }

            li.innerHTML = `
                <div class="todo-content">
                    <div class="checkbox-wrapper">
                        <input type="checkbox" ${todo.completed ? 'checked' : ''}>
                        <div class="checkbox-custom"></div>
                    </div>
                    <span class="todo-text">${escapeHTML(todo.text)}</span>
                </div>
                <button class="delete-btn" aria-label="Delete task">
                    <i class="fas fa-trash-alt"></i>
                </button>
            `;
            
            todoList.appendChild(li);
        });

        // Update items left count
        const activeCount = todos.filter(t => !t.completed).length;
        itemsLeft.textContent = `${activeCount} item${activeCount !== 1 ? 's' : ''} left`;
        
        // Handle clear completed button visibility based on whether any completed items exist
        const hasCompleted = todos.some(t => t.completed);
        clearCompletedBtn.style.visibility = hasCompleted ? 'visible' : 'hidden';
    }
    
    // XSS Mitigation
    function escapeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
    
    // Add fadeOut animation dynamically
    if (!document.getElementById('dynamic-animations')) {
        const style = document.createElement('style');
        style.id = 'dynamic-animations';
        style.textContent = `
            @keyframes fadeOut {
                from { opacity: 1; transform: translateX(0); }
                to { opacity: 0; transform: translateX(20px); }
            }
        `;
        document.head.appendChild(style);
    }
});
