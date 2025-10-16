class TodoApp {
    constructor() {
        this.todos = this.loadTodos();
        this.nextId = this.getNextId();
        
        this.initializeElements();
        this.bindEvents();
        this.render();
    }

    initializeElements() {
        this.todoInput = document.getElementById('todoInput');
        this.todoList = document.getElementById('todoList');
        this.addTodoForm = document.getElementById('addTodoForm');
        this.emptyState = document.getElementById('emptyState');
        this.todoCounter = document.getElementById('todoCounter');
    }

    bindEvents() {
        
        this.addTodoForm.addEventListener('submit', (e) => this.handleAddTodo(e));
        
        
        this.todoList.addEventListener('click', (e) => this.handleTodoClick(e));
        this.todoList.addEventListener('dblclick', (e) => this.handleTodoDoubleClick(e));
        this.todoList.addEventListener('keydown', (e) => this.handleTodoKeydown(e));
    }


    handleAddTodo(e) {
        e.preventDefault();
        const text = this.todoInput.value.trim();
        
        if (text) {
            const todo = {
                id: this.nextId++,
                text: text,
                completed: false,
                createdAt: new Date().toISOString()
            };
            
            this.todos.unshift(todo);
            this.saveTodos();
            this.render();
            this.todoInput.value = '';
            this.todoInput.focus();
        }
    }

    handleTodoClick(e) {
        const todoItem = e.target.closest('.todo-item');
        if (!todoItem) return;
        
        const todoId = parseInt(todoItem.dataset.id);
        const todo = this.todos.find(t => t.id === todoId);
        
        if (e.target.classList.contains('todo-checkbox')) {
            this.toggleTodo(todoId);
        } else if (e.target.classList.contains('delete-btn') || e.target.closest('.delete-btn')) {
            this.deleteTodo(todoId);
        } else if (e.target.classList.contains('edit-btn') || e.target.closest('.edit-btn')) {
            this.editTodo(todoId);
        }
    }


    toggleTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveTodos();
            this.render();
        }
    }

    deleteTodo(id) {
        const todoItem = document.querySelector(`[data-id="${id}"]`);
        if (todoItem) {
            todoItem.classList.add('removing');
            setTimeout(() => {
                this.todos = this.todos.filter(t => t.id !== id);
                this.saveTodos();
                this.render();
            }, 300);
        }
    }

    editTodo(id) {
        const todoItem = document.querySelector(`[data-id="${id}"]`);
        const todoText = todoItem.querySelector('.todo-text');
        const currentText = todoText.textContent;
        
        const input = document.createElement('input');
        input.type = 'text';
        input.value = currentText;
        input.className = 'todo-edit-input';
        input.style.cssText = `
            flex: 1;
            padding: 0.5rem;
            border: 2px solid var(--accent);
            border-radius: 6px;
            background: var(--bg-primary);
            color: var(--text-primary);
            font-size: 1rem;
        `;
        
        todoText.style.display = 'none';
        todoText.parentNode.insertBefore(input, todoText);
        input.focus();
        input.select();
        
        input.addEventListener('blur', () => this.saveEdit(input));
    }

    saveEdit(input) {
        const newText = input.value.trim();
        const todoItem = input.closest('.todo-item');
        const todoId = parseInt(todoItem.dataset.id);
        const todo = this.todos.find(t => t.id === todoId);
        
        if (newText && newText !== todo.text) {
            todo.text = newText;
            this.saveTodos();
        }
        
        this.cancelEdit(input);
    }

    cancelEdit(input) {
        const todoText = input.parentNode.querySelector('.todo-text');
        todoText.style.display = 'block';
        input.remove();
    }


    render() {
        if (this.todos.length === 0) {
            this.emptyState.style.display = 'block';
            this.todoList.innerHTML = '';
        } else {
            this.emptyState.style.display = 'none';
            this.todoList.innerHTML = this.todos.map(todo => this.createTodoHTML(todo)).join('');
        }
        this.updateCounter();
    }

    createTodoHTML(todo) {
        return `
            <li class="todo-item ${todo.completed ? 'completed' : ''}" data-id="${todo.id}">
                <div class="todo-checkbox ${todo.completed ? 'checked' : ''}"></div>
                <span class="todo-text">${this.escapeHtml(todo.text)}</span>
                <div class="todo-actions">
                    <button class="todo-btn edit-btn" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="todo-btn delete-btn" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </li>
        `;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    updateCounter() {
        if (!this.todoCounter) return;
        const totalCount = this.todos.length;
        const remainingCount = this.todos.filter(t => !t.completed).length;
        const completedCount = totalCount - remainingCount;
        this.todoCounter.textContent = `${remainingCount}/${totalCount}`;
        this.todoCounter.title = `Active: ${remainingCount} • Completed: ${completedCount} • Total: ${totalCount}`;
    }

    getNextId() {
        return this.todos.length > 0 ? Math.max(...this.todos.map(t => t.id)) + 1 : 1;
    }

    saveTodos() {
        localStorage.setItem('todos', JSON.stringify(this.todos));
        localStorage.setItem('nextId', this.nextId.toString());
    }

    loadTodos() {
        const savedTodos = localStorage.getItem('todos');
        const savedNextId = localStorage.getItem('nextId');
        
        this.nextId = savedNextId ? parseInt(savedNextId) : 1;
        return savedTodos ? JSON.parse(savedTodos) : [];
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new TodoApp();
});
