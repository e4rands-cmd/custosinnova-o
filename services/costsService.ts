import { supabase } from './supabaseClient'
import type { CostItem } from '../types'

interface SupabaseCost {
  id: string
  user_id: string
  designation: string
  amount: number
  frequency: string
  category: string
  created_at: string
}

function mapCost(item: SupabaseCost): CostItem {
  return {
    id: item.id,
    designation: item.designation,
    amount: item.amount,
    frequency: item.frequency as CostItem['frequency'],
    category: item.category as CostItem['category'],
  }
}

export const costsService = {
  async getAll(): Promise<{ data: CostItem[]; error: string | null }> {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { data: [], error: 'Utilizador não autenticado' }

    const { data, error } = await supabase
      .from('costs')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) return { data: [], error: error.message }
    return { data: (data || []).map(mapCost), error: null }
  },

  async add(cost: Omit<CostItem, 'id'>): Promise<{ data: CostItem | null; error: string | null }> {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { data: null, error: 'Utilizador não autenticado' }

    const { data, error } = await supabase
      .from('costs')
      .insert({
        user_id: user.id,
        designation: cost.designation,
        amount: cost.amount,
        frequency: cost.frequency,
        category: cost.category,
      })
      .select()
      .single()

    if (error) return { data: null, error: error.message }
    return { data: mapCost(data), error: null }
  },

  async remove(id: string): Promise<{ error: string | null }> {
    const { error } = await supabase
      .from('costs')
      .delete()
      .eq('id', id)

    return { error: error?.message || null }
  },

  async update(id: string, updates: Partial<CostItem>): Promise<{ error: string | null }> {
    const { error } = await supabase
      .from('costs')
      .update({
        designation: updates.designation,
        amount: updates.amount,
        frequency: updates.frequency,
        category: updates.category,
      })
      .eq('id', id)

    return { error: error?.message || null }
  },
}