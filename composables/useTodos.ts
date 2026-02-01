import type { Todo } from '~/types/todo'

export const useTodos = () => {
  const todos = ref<Todo[]>([])

  const loadTodos = () => {
    if (process.client) {
      const stored = localStorage.getItem('todos')
      if (stored) {
        try {
          todos.value = JSON.parse(stored).map((todo: any) => ({
            ...todo,
            createdAt: new Date(todo.createdAt)
          }))
        } catch (error) {
          console.error('Error parsing stored todos:', error)
          todos.value = []
        }
      }
    }
  }

  const saveTodos = () => {
    if (process.client) {
      localStorage.setItem('todos', JSON.stringify(todos.value))
    }
  }

  const addTodo = (text: string) => {
    const newTodo: Todo = {
      id: crypto.randomUUID(),
      text: text.trim(),
      completed: false,
      createdAt: new Date()
    }
    todos.value.push(newTodo)
    saveTodos()
    return newTodo
  }

  const deleteTodo = (id: string) => {
    const index = todos.value.findIndex(todo => todo.id === id)
    if (index > -1) {
      todos.value.splice(index, 1)
      saveTodos()
    }
  }

  const toggleTodo = (id: string) => {
    const todo = todos.value.find(t => t.id === id)
    if (todo) {
      todo.completed = !todo.completed
      saveTodos()
    }
  }

  const reorderTodos = (oldIndex: number, newIndex: number) => {
    const [movedTodo] = todos.value.splice(oldIndex, 1)
    todos.value.splice(newIndex, 0, movedTodo)
    saveTodos()
  }

  onMounted(() => {
    loadTodos()
  })

  watch(todos, saveTodos, { deep: true })

  return {
    todos,
    addTodo,
    deleteTodo,
    toggleTodo,
    reorderTodos
  }
}