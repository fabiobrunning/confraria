'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useQueryClient } from '@tanstack/react-query'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { PageContainer, PageHeader } from '@/components/layout'
import { useToast } from '@/hooks/use-toast'
import { useAdmin } from '@/hooks/use-admin'
import { maskPhone, cleanPhone } from '@/lib/utils/phone'
import { ArrowLeft, Loader2, Copy, CheckCircle2 } from 'lucide-react'

export default function MemberNewPage() {
  const { isAdmin, loading: adminLoading } = useAdmin(true, true)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    full_name: '',
    phone: '',
    role: 'member' as 'member' | 'admin',
  })
  const [credentials, setCredentials] = useState<{ name: string; phone: string; password: string } | null>(null)
  const [copied, setCopied] = useState(false)
  const router = useRouter()
  const queryClient = useQueryClient()
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch('/api/members', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: formData.full_name.trim(),
          phone: cleanPhone(formData.phone),
          role: formData.role,
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Erro ao cadastrar membro')
      }

      // A lista de membros compartilha o cache ['profiles'] — invalidar aqui
      // faz a tela /members já abrir com o novo membro.
      queryClient.invalidateQueries({ queryKey: ['profiles'] })

      setCredentials({
        name: formData.full_name.trim(),
        phone: maskPhone(formData.phone),
        password: result.tempPassword,
      })
      setFormData({ full_name: '', phone: '', role: 'member' })
    } catch (error) {
      toast({
        title: 'Erro ao cadastrar',
        description: error instanceof Error ? error.message : 'Tente novamente.',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = async () => {
    if (!credentials) return
    const text =
      `Olá, ${credentials.name}! Seu acesso à Confraria Pedra Branca:\n\n` +
      `Telefone: ${credentials.phone}\n` +
      `Senha temporária: ${credentials.password}\n\n` +
      `Troque a senha depois do primeiro acesso.`
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (adminLoading || !isAdmin) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <PageContainer>
      <PageHeader
        title="Novo Membro"
        description="Cadastre um membro e entregue a senha temporária a ele"
        action={
          <Link href="/members">
            <Button variant="ghost">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Voltar
            </Button>
          </Link>
        }
      />

      <Card className="max-w-xl">
        <CardHeader>
          <CardTitle>Dados do membro</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="full_name">Nome completo</Label>
              <Input
                id="full_name"
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                placeholder="Maria Silva"
                required
                minLength={2}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Celular</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: maskPhone(e.target.value) })}
                placeholder="(48) 99999-9999"
                required
              />
              <p className="text-xs text-muted-foreground">
                É com o celular que o membro faz login.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="role">Perfil de acesso</Label>
              <Select
                value={formData.role}
                onValueChange={(value) => setFormData({ ...formData, role: value as 'member' | 'admin' })}
              >
                <SelectTrigger id="role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="member">Membro</SelectItem>
                  <SelectItem value="admin">Administrador</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button type="submit" disabled={loading} className="w-full">
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Cadastrar membro
            </Button>
          </form>
        </CardContent>
      </Card>

      <Dialog
        open={!!credentials}
        onOpenChange={(open) => {
          if (!open) {
            setCredentials(null)
            router.push('/members')
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Membro cadastrado</DialogTitle>
            <DialogDescription>
              Esta senha aparece uma única vez. Copie e envie ao membro antes de fechar.
            </DialogDescription>
          </DialogHeader>

          {credentials && (
            <div className="space-y-4">
              <div className="rounded-lg border border-white/[0.06] p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Membro</span>
                  <span className="font-medium">{credentials.name}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Telefone</span>
                  <span className="font-medium">{credentials.phone}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Senha temporária</span>
                  <span className="font-mono font-medium">{credentials.password}</span>
                </div>
              </div>

              <Button onClick={handleCopy} className="w-full" variant="outline">
                {copied ? (
                  <>
                    <CheckCircle2 className="mr-2 h-4 w-4" />
                    Copiado
                  </>
                ) : (
                  <>
                    <Copy className="mr-2 h-4 w-4" />
                    Copiar mensagem de boas-vindas
                  </>
                )}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </PageContainer>
  )
}
