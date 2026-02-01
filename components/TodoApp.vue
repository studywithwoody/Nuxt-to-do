<template>
  <div class="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
    <div class="container mx-auto px-4 py-8 max-w-2xl">
      <header class="text-center mb-12">
        <h1 class="text-5xl font-bold text-white mb-4 tracking-tight">
          Todo List
        </h1>
        <p class="text-blue-200 text-lg">
          Organize your day with style
        </p>
      </header>

      <main class="space-y-6">
        <!-- Add Todo Form -->
        <div class="glass-morphism rounded-2xl p-6 shadow-2xl">
          <form @submit.prevent="addNewTodo" class="flex gap-3">
            <input
              v-model="newTodoText"
              type="text"
              placeholder="What needs to be done?"
              class="flex-1 px-6 py-4 rounded-xl bg-white/10 backdrop-blur-md text-white placeholder-blue-200 border border-white/20 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400/50 transition-all duration-300"
            />
            <button
              type="submit"
              :disabled="!newTodoText.trim()"
              class="px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold rounded-xl hover:from-blue-600 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-blue-400/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 active:scale-95"
            >
              Add Todo
            </button>
          </form>
        </div>

        <!-- Todo List -->
        <div class="glass-morphism rounded-2xl p-6 shadow-2xl min-h-[400px]">
          <div v-if="todos.length === 0" class="text-center py-16">
            <div class="text-6xl mb-4">📝</div>
            <p class="text-blue-200 text-xl">No todos yet. Add one above to get started!</p>
          </div>
          
          <draggable
            v-else
            v-model="todoList"
            tag="ul"
            :animation="200"
            ghost-class="ghost"
            chosen-class="chosen"
            drag-class="drag"
            item-key="id"
            @end="onDragEnd"
            class="space-y-3"
          >
            <template #item="{ element: todo }">
              <li
                class="todo-item group"
                :class="{ 'completed': todo.completed }"
              >
                <div class="flex items-center gap-4 p-4 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10 hover:bg-white/10 transition-all duration-300">
                  <!-- Drag Handle -->
                  <div class="drag-handle cursor-move opacity-50 hover:opacity-100 transition-opacity">
                    <svg class="w-6 h-6 text-blue-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 8h16M4 16h16" />
                    </svg>
                  </div>

                  <!-- Checkbox -->
                  <button
                    @click="toggleTodo(todo.id)"
                    class="flex-shrink-0 w-6 h-6 rounded-full border-2 border-blue-400 flex items-center justify-center transition-all duration-300 hover:border-blue-300"
                    :class="{ 'bg-gradient-to-r from-blue-500 to-purple-600 border-transparent': todo.completed }"
                  >
                    <svg
                      v-if="todo.completed"
                      class="w-4 h-4 text-white"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7" />
                    </svg>
                  </button>

                  <!-- Todo Text -->
                  <span
                    class="flex-1 text-white text-lg select-none cursor-pointer"
                :class="{ 'line-through opacity-60': todo.completed }"
                    @click="toggleTodo(todo.id)"
                  >
                    {{ todo.text }}
                  </span>

                  <!-- Delete Button -->
                  <button
                    @click="deleteTodo(todo.id)"
                    class="opacity-0 group-hover:opacity-100 transition-all duration-300 p-2 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-300 hover:text-red-200 transform hover:scale-110"
                  >
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </li>
            </template>
          </draggable>
        </div>

        <!-- Stats -->
        <div v-if="todos.length > 0" class="glass-morphism rounded-2xl p-6 shadow-2xl">
          <div class="flex justify-around text-center">
            <div>
              <div class="text-3xl font-bold text-blue-300">{{ todos.length }}</div>
              <div class="text-blue-200 text-sm">Total</div>
            </div>
            <div>
              <div class="text-3xl font-bold text-green-300">{{ completedCount }}</div>
              <div class="text-green-200 text-sm">Completed</div>
            </div>
            <div>
              <div class="text-3xl font-bold text-orange-300">{{ pendingCount }}</div>
              <div class="text-orange-200 text-sm">Pending</div>
            </div>
          </div>
        </div>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import draggable from 'vuedraggable'

const { todos, addTodo, deleteTodo, toggleTodo } = useTodos()
const newTodoText = ref('')

const todoList = computed({
  get: () => todos.value,
  set: (value) => {
    // This will be handled by the onDragEnd callback
  }
})

const completedCount = computed(() => 
  todos.value.filter(todo => todo.completed).length
)

const pendingCount = computed(() => 
  todos.value.filter(todo => !todo.completed).length
)

const addNewTodo = () => {
  const text = newTodoText.value.trim()
  if (text) {
    addTodo(text)
    newTodoText.value = ''
  }
}

const onDragEnd = (event: any) => {
  const { oldIndex, newIndex } = event
  if (oldIndex !== newIndex) {
    const [movedTodo] = todos.value.splice(oldIndex, 1)
    todos.value.splice(newIndex, 0, movedTodo)
  }
}
</script>

<style>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  scroll-behavior: smooth;
}

body {
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* Custom scrollbar */
::-webkit-scrollbar {
  width: 8px;
}

::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
}

::-webkit-scrollbar-thumb {
  background: rgba(59, 130, 246, 0.5);
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: rgba(59, 130, 246, 0.7);
}
</style>

<style scoped>
.glass-morphism {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.ghost {
  opacity: 0.5;
  background: rgba(59, 130, 246, 0.1);
  border: 2px dashed rgba(59, 130, 246, 0.5);
}

.chosen {
  transform: rotate(2deg);
  box-shadow: 0 10px 30px rgba(59, 130, 246, 0.3);
}

.drag {
  transform: rotate(2deg) scale(1.05);
  box-shadow: 0 20px 40px rgba(59, 130, 246, 0.4);
  z-index: 1000;
}

.todo-item {
  transition: all 0.3s ease;
}

.todo-item.completed {
  opacity: 0.7;
}

.drag-handle {
  touch-action: none;
}

/* Custom animations */
@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.todo-item {
  animation: slideIn 0.3s ease-out;
}

/* Smooth transitions for all interactive elements */
* {
  transition: color 0.3s ease, background-color 0.3s ease, border-color 0.3s ease, transform 0.3s ease;
}
</style>