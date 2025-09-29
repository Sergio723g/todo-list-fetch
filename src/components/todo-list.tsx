"use client"

import type React from "react"

import { useState, useEffect } from "react"

interface Todo {
  id: number
  label: string
  is_done: boolean
}

interface User {
  id: number
  name: string
  todos: Todo[]
}

function TodoList() {
  const [entrada, setEntrada] = useState("")
  const [todos, setTodos] = useState<Todo[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const username = "tu-usuario" // Cambia esto por tu nombre de usuario

  const API_BASE = "https://playground.4geeks.com/todo"

  useEffect(() => {
    loadTodos()
  }, [])

  const loadTodos = async () => {
    try {
      setLoading(true)
      setError(null)

      // First, try to get the user
      const userResponse = await fetch(`${API_BASE}/users/${username}`)

      if (userResponse.status === 404) {
        // User doesn't exist, create it
        await createUser()
        setTodos([])
      } else if (userResponse.ok) {
        const userData: User = await userResponse.json()
        setTodos(userData.todos || [])
      } else {
        throw new Error("Error al cargar las tareas")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido")
      console.error("Error loading todos:", err)
    } finally {
      setLoading(false)
    }
  }

  const createUser = async () => {
    try {
      const response = await fetch(`${API_BASE}/users/${username}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      })

      if (!response.ok) {
        throw new Error("Error al crear usuario")
      }
    } catch (err) {
      console.error("Error creating user:", err)
      throw err
    }
  }

  const manejarCambio = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEntrada(e.target.value)
  }

  const manejarEnter = async (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && entrada.trim() !== "") {
      try {
        setError(null)

        const response = await fetch(`${API_BASE}/todos/${username}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            label: entrada.trim(),
            is_done: false,
          }),
        })

        if (response.ok) {
          const newTodo: Todo = await response.json()
          setTodos((prevTodos) => [...prevTodos, newTodo])
          setEntrada("")
        } else {
          throw new Error("Error al agregar la tarea")
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Error al agregar tarea")
        console.error("Error adding todo:", err)
      }
    }
  }

  const eliminarEntrada = async (todoId: number) => {
    try {
      setError(null)

      const response = await fetch(`${API_BASE}/todos/${todoId}`, {
        method: "DELETE",
      })

      if (response.ok) {
        setTodos((prevTodos) => prevTodos.filter((todo) => todo.id !== todoId))
      } else {
        throw new Error("Error al eliminar la tarea")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al eliminar tarea")
      console.error("Error deleting todo:", err)
    }
  }

  const toggleTodo = async (todoId: number, currentStatus: boolean) => {
    try {
      setError(null)

      const response = await fetch(`${API_BASE}/todos/${todoId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          is_done: !currentStatus,
        }),
      })

      if (response.ok) {
        const updatedTodo: Todo = await response.json()
        setTodos((prevTodos) => prevTodos.map((todo) => (todo.id === todoId ? updatedTodo : todo)))
      } else {
        throw new Error("Error al actualizar la tarea")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al actualizar tarea")
      console.error("Error updating todo:", err)
    }
  }

  if (loading) {
    return (
      <div className="contenedor">
        <div style={{ padding: "20px", maxWidth: "400px", textAlign: "center" }}>
          <p>Cargando tareas...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="contenedor">
      <div style={{ padding: "20px", maxWidth: "400px" }}>
        <h1>Todos - Sincronizado con API</h1>

        {error && (
          <div
            style={{
              color: "red",
              backgroundColor: "#ffebee",
              padding: "10px",
              borderRadius: "4px",
              marginBottom: "10px",
            }}
          >
            {error}
            <button onClick={loadTodos} style={{ marginLeft: "10px", fontSize: "12px" }}>
              Reintentar
            </button>
          </div>
        )}

        <input
          type="text"
          value={entrada}
          onChange={manejarCambio}
          onKeyDown={manejarEnter}
          placeholder="Escribe y presiona Enter"
          style={{ width: "100%", padding: "8px", marginBottom: "10px" }}
        />

        <p style={{ fontSize: "14px", color: "#666" }}>Total: {todos.length} tareas</p>

        <ul style={{ marginTop: "20px", listStyle: "none", paddingLeft: "0" }}>
          {todos.map((todo) => (
            <li
              key={todo.id}
              style={{
                marginBottom: "10px",
                display: "flex",
                alignItems: "center",
                padding: "8px",
                backgroundColor: todo.is_done ? "#f0f0f0" : "white",
                borderRadius: "4px",
                border: "1px solid #ddd",
              }}
            >
              <input
                type="checkbox"
                checked={todo.is_done}
                onChange={() => toggleTodo(todo.id, todo.is_done)}
                style={{ marginRight: "10px" }}
              />

              <span
                style={{
                  flex: 1,
                  textDecoration: todo.is_done ? "line-through" : "none",
                  color: todo.is_done ? "#666" : "black",
                }}
              >
                {todo.label}
              </span>

              <button
                onClick={() => eliminarEntrada(todo.id)}
                style={{
                  marginLeft: "10px",
                  color: "white",
                  backgroundColor: "#ff4444",
                  border: "none",
                  padding: "4px 8px",
                  cursor: "pointer",
                  borderRadius: "4px",
                }}
              >
                ❌
              </button>
            </li>
          ))}

          {todos.length === 0 && (
            <li style={{ textAlign: "center", color: "#666", fontStyle: "italic" }}>
              No hay tareas. ¡Agrega una nueva!
            </li>
          )}
        </ul>
      </div>
    </div>
  )
}

export default TodoList
