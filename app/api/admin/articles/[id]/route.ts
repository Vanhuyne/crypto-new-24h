import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { slugify } from '@/lib/utils/slugify'
import { uniqueSlug } from '@/lib/utils/uniqueSlug'
import { ArticleStatus } from '@/lib/types'

type PatchBody = {
  status?: ArticleStatus
  title_vi?: string
  content_vi?: string
  summary_vi?: string
}
const VN_FIELDS = ['title_vi', 'content_vi', 'summary_vi'] as const

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const body = await request.json() as PatchBody
  const { status } = body

  if (!status) {
    const update: Record<string, unknown> = {}
    for (const field of VN_FIELDS) {
      if (field in body) update[field] = body[field]
    }

    const { error } = await supabase.from('articles').update(update).eq('id', id)
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ success: true })
  }

  if (status === 'rejected') {
    const { error } = await supabase.from('articles').update({ status }).eq('id', id)
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ success: true })
  }

  if (status === 'published') {
    const { data: article, error: readError } = await supabase
      .from('articles')
      .select('id, title_vi, content_vi, summary_vi')
      .eq('id', id)
      .single()

    if (readError || !article) {
      return NextResponse.json(
        { error: readError?.message ?? 'Not found' },
        { status: readError ? 500 : 404 }
      )
    }

    const merged = {
      title_vi: body.title_vi ?? article.title_vi ?? '',
      content_vi: body.content_vi ?? article.content_vi ?? '',
      summary_vi: body.summary_vi ?? article.summary_vi ?? '',
    }

    const missing = VN_FIELDS.filter((field) => !merged[field].trim())
    if (missing.length) {
      return NextResponse.json({ error: 'missing_fields', fields: missing }, { status: 400 })
    }

    const baseSlug = slugify(merged.title_vi)
    if (!baseSlug) {
      return NextResponse.json({ error: 'missing_fields', fields: ['title_vi'] }, { status: 400 })
    }

    const slug = await uniqueSlug(baseSlug, async (candidate) => {
      const { data, error } = await supabase
        .from('articles')
        .select('id')
        .eq('slug', candidate)
        .neq('id', id)
        .maybeSingle()

      if (error) throw error
      return data !== null
    })

    const now = new Date().toISOString()
    const { error } = await supabase
      .from('articles')
      .update({
        ...merged,
        slug,
        status,
        translated_at: now,
        published_at: now,
      })
      .eq('id', id)

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ success: true })
  }

  return NextResponse.json({ error: 'invalid_status' }, { status: 400 })
}
