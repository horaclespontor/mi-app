'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

type Tarea = {
  id: number
  titulo: string
  completada: boolean
}

export default function Home() {
  const [tareas, setTareas] = useState<Tarea[]>([])
  const [nuevaTarea, setNuevaTarea] = useState('')
  const [cargando, setCargando] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const verificar = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) router.push('/login')
      else cargarTareas()
    }
    verificar()
  }, [])

  const cargarTareas = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data } = await supabase
      .from('tareas')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    setTareas(data || [])
    setCargando(false)
  }

  const agregarTarea = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!nuevaTarea.trim()) return

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    await supabase.from('tareas').insert({ titulo: nuevaTarea, user_id: user.id })
    setNuevaTarea('')
    cargarTareas()
  }

  const toggleTarea = async (tarea: Tarea) => {
    await supabase
      .from('tareas')
      .update({ completada: !tarea.completada })
      .eq('id', tarea.id)
    cargarTareas()
  }

  const borrarTarea = async (id: number) => {
    await supabase.from('tareas').delete().eq('id', id)
    cargarTareas()
  }

  const cerrarSesion = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  if (cargando) return <div className="p-8 text-center">Cargando...</div>

  return (
    <div className="min-h-screen bg-zinc-50 p-4 md:p-8">
      <div className="max-w-2xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">Mis Tareas</h1>
          <Button variant="outline" onClick={cerrarSesion}>Salir</Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Agregar nueva tarea</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={agregarTarea} className="flex gap-2">
              <Input
                value={nuevaTarea}
                onChange={(e) => setNuevaTarea(e.target.value)}
                placeholder="Ej: Comprar leche"
              />
              <Button type="submit">Agregar</Button>
            </form>
          </CardContent>
        </Card>

        <div className="mt-6 space-y-2">
          {tareas.length === 0 && (
            <p className="text-center text-zinc-500 py-8">
              No tienes tareas. ¡Agrega una arriba!
            </p>
          )}
          {tareas.map((tarea) => (
            <div
              key={tarea.id}
              className="flex items-center gap-3 bg-white p-4 rounded-lg border"
            >
              <input
                type="checkbox"
                checked={tarea.completada}
                onChange={() => toggleTarea(tarea)}
                className="w-5 h-5"
              />
              <span className={`flex-1 ${tarea.completada ? 'line-through text-zinc-400' : ''}`}>
                {tarea.titulo}
              </span>
              <Button variant="destructive" size="sm" onClick={() => borrarTarea(tarea.id)}>
                Borrar
              </Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
