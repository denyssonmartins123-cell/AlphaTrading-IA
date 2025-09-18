'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { UserProfile } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

const profileFormSchema = z.object({
  riskProfile: z.string().min(1, { message: 'Por favor, selecione um perfil de risco.' }),
  tradingPreferences: z.string().min(10, {
    message: 'As preferências devem ter pelo menos 10 caracteres.',
  }).max(200, {
    message: 'As preferências não devem ter mais de 200 caracteres.'
  }),
});

type ProfileFormValues = z.infer<typeof profileFormSchema>;

interface UserProfileFormProps {
  userProfile: UserProfile;
  onProfileChange: (profile: UserProfile) => void;
}

export function UserProfileForm({ userProfile, onProfileChange }: UserProfileFormProps) {
  const { toast } = useToast();
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: userProfile,
  });

  function onSubmit(data: ProfileFormValues) {
    onProfileChange(data);
    toast({
      title: 'Perfil Atualizado',
      description: 'Seu perfil de trading foi salvo com sucesso.',
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Perfil de Trading</CardTitle>
        <CardDescription>
          Ajuste seu perfil para receber sinais de IA personalizados.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <FormField
              control={form.control}
              name="riskProfile"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Perfil de Risco</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione seu perfil de risco" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="conservative">Conservador</SelectItem>
                      <SelectItem value="moderate">Moderado</SelectItem>
                      <SelectItem value="aggressive">Agressivo</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    Isso ajuda a IA a filtrar sinais com base na sua tolerância ao risco.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="tradingPreferences"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Preferências de Trading</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Ex: Prefiro ações de tecnologia, day trade, etc."
                      className="resize-none"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Descreva seus mercados ou estratégias preferidas.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full">Salvar Perfil</Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
