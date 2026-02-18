'use client'

import { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import { callAIAgent, type AIAgentResponse } from '@/lib/aiAgent'
import {
  FiEdit,
  FiDownload,
  FiRefreshCw,
  FiPlus,
  FiSettings,
  FiGrid,
  FiFileText,
  FiTrendingUp,
  FiImage,
  FiChevronRight,
  FiCheck,
  FiX,
  FiSearch,
  FiStar,
  FiBarChart2,
  FiArrowLeft,
  FiCopy,
  FiEye,
  FiTag,
  FiLoader,
  FiAlertCircle,
  FiCheckCircle,
  FiChevronDown,
  FiBookOpen,
  FiTarget,
  FiZap,
  FiLayers,
  FiActivity,
} from 'react-icons/fi'

// =====================================================
// CONSTANTS
// =====================================================
const CONTENT_ORCHESTRATOR_ID = '6995b87f9838fedc8ed31c11'
const GRAPHIC_GENERATOR_ID = '6995b87fd207934008243ea7'

// =====================================================
// TYPES
// =====================================================
interface ContentProject {
  id: string
  title: string
  contentType: string
  seoScore: number
  date: string
  status: string
  data: ContentData
  graphicData?: GraphicData | null
}

interface ContentData {
  article_title?: string
  article_content?: string
  meta_description?: string
  word_count?: number
  seo_score?: number
  keyword_density?: number
  readability_score?: string
  competition_level?: string
  content_grade?: string
  optimization_suggestions?: string[]
  related_keywords?: string[]
  headings?: string[]
}

interface GraphicData {
  image_description?: string
  style_applied?: string
  design_notes?: string
  image_url?: string
}

interface AppSettings {
  defaultTone: string
  contentLength: number
  brandVoice: string
}

type ScreenType = 'dashboard' | 'output' | 'settings'

// =====================================================
// MARKDOWN RENDERER
// =====================================================
function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold text-foreground">
        {part}
      </strong>
    ) : (
      part
    )
  )
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return (
            <h4 key={i} className="font-semibold text-sm mt-3 mb-1 text-foreground">
              {line.slice(4)}
            </h4>
          )
        if (line.startsWith('## '))
          return (
            <h3 key={i} className="font-semibold text-base mt-3 mb-1 text-foreground">
              {line.slice(3)}
            </h3>
          )
        if (line.startsWith('# '))
          return (
            <h2 key={i} className="font-bold text-lg mt-4 mb-2 text-foreground">
              {line.slice(2)}
            </h2>
          )
        if (line.startsWith('- ') || line.startsWith('* '))
          return (
            <li key={i} className="ml-4 list-disc text-sm text-muted-foreground">
              {formatInline(line.slice(2))}
            </li>
          )
        if (/^\d+\.\s/.test(line))
          return (
            <li key={i} className="ml-4 list-decimal text-sm text-muted-foreground">
              {formatInline(line.replace(/^\d+\.\s/, ''))}
            </li>
          )
        if (!line.trim()) return <div key={i} className="h-1" />
        return (
          <p key={i} className="text-sm text-muted-foreground leading-relaxed">
            {formatInline(line)}
          </p>
        )
      })}
    </div>
  )
}

// =====================================================
// UTILITY FUNCTIONS
// =====================================================
function getScoreColor(score: number): string {
  if (score >= 70) return 'text-green-600'
  if (score >= 50) return 'text-yellow-600'
  return 'text-red-500'
}

function getScoreBg(score: number): string {
  if (score >= 70) return 'bg-green-100 text-green-700 border-green-200'
  if (score >= 50) return 'bg-yellow-100 text-yellow-700 border-yellow-200'
  return 'bg-red-100 text-red-700 border-red-200'
}

function getScoreRingColor(score: number): string {
  if (score >= 70) return 'stroke-green-500'
  if (score >= 50) return 'stroke-yellow-500'
  return 'stroke-red-500'
}

// =====================================================
// SAMPLE DATA
// =====================================================
const SAMPLE_PROJECTS: ContentProject[] = [
  {
    id: 'sample-1',
    title: 'The Future of AI in Digital Marketing',
    contentType: 'Blog Post',
    seoScore: 85,
    date: '2026-02-15',
    status: 'Published',
    data: {
      article_title: 'The Future of AI in Digital Marketing',
      article_content: '## Introduction\n\nArtificial intelligence is reshaping the digital marketing landscape at an unprecedented pace. From personalized customer experiences to predictive analytics, AI tools are empowering marketers to make data-driven decisions with remarkable precision.\n\n## Key Trends\n\n### 1. Hyper-Personalization\n\nAI algorithms analyze user behavior patterns to deliver tailored content recommendations, increasing engagement rates by up to **40%** compared to generic campaigns.\n\n### 2. Predictive Analytics\n\nMachine learning models can forecast customer purchasing behavior, allowing marketers to proactively adjust their strategies and allocate budgets more effectively.\n\n### 3. Automated Content Creation\n\nNatural language generation tools are producing high-quality marketing copy at scale, reducing production time by **60%** while maintaining brand consistency.\n\n## Conclusion\n\nThe integration of AI in marketing is no longer optional -- it is essential for competitive advantage in the modern marketplace.',
      meta_description: 'Explore how artificial intelligence is transforming digital marketing strategies, from hyper-personalization to predictive analytics and automated content creation.',
      word_count: 1850,
      seo_score: 85,
      keyword_density: 2.3,
      readability_score: 'Good',
      competition_level: 'Medium',
      content_grade: 'A-',
      optimization_suggestions: [
        'Add more internal links to related articles',
        'Include statistical data to support claims',
        'Optimize header image alt text for target keywords',
        'Add a FAQ section for featured snippet opportunities',
      ],
      related_keywords: ['AI marketing tools', 'digital marketing automation', 'machine learning marketing', 'personalized marketing', 'predictive analytics'],
      headings: ['Introduction', 'Key Trends', 'Hyper-Personalization', 'Predictive Analytics', 'Automated Content Creation', 'Conclusion'],
    },
    graphicData: null,
  },
  {
    id: 'sample-2',
    title: '10 Email Marketing Best Practices for 2026',
    contentType: 'Email Newsletter',
    seoScore: 72,
    date: '2026-02-12',
    status: 'Draft',
    data: {
      article_title: '10 Email Marketing Best Practices for 2026',
      article_content: '## Introduction\n\nDiscover the latest email marketing strategies that drive conversions and build lasting customer relationships.\n\n## Best Practices\n\n### 1. Segment Your Audience\n\nUse behavioral data and demographics to create targeted segments that receive highly relevant content.\n\n### 2. Optimize Subject Lines\n\nA/B test subject lines to find what resonates. Keep them under **50 characters** for mobile optimization.\n\n## Conclusion\n\nImplementing these practices will dramatically improve your email engagement metrics.',
      meta_description: 'Learn the top 10 email marketing best practices for 2026 to boost open rates and drive customer engagement.',
      word_count: 1200,
      seo_score: 72,
      keyword_density: 1.8,
      readability_score: 'Very Good',
      competition_level: 'High',
      content_grade: 'B+',
      optimization_suggestions: ['Add more action-oriented CTAs', 'Include case studies from real campaigns'],
      related_keywords: ['email marketing', 'newsletter best practices', 'email automation'],
      headings: ['Introduction', 'Best Practices', 'Segment Your Audience', 'Optimize Subject Lines', 'Conclusion'],
    },
    graphicData: null,
  },
  {
    id: 'sample-3',
    title: 'Summer Sale Landing Page Copy',
    contentType: 'Landing Page',
    seoScore: 91,
    date: '2026-02-10',
    status: 'Published',
    data: {
      article_title: 'Summer Sale Landing Page Copy',
      article_content: '## Headline\n\nUnlock Summer Savings -- Up to **50% Off** Premium Products\n\n## Sub-headline\n\nLimited time offer. Shop our curated collection of seasonal favorites before they sell out.\n\n## Benefits\n\n- Free shipping on orders over $50\n- 30-day hassle-free returns\n- Exclusive member-only deals\n\n## Call to Action\n\nShop Now and save big this summer. Use code **SUMMER50** at checkout.',
      meta_description: 'Shop our biggest summer sale with up to 50% off. Limited time offer on premium products.',
      word_count: 600,
      seo_score: 91,
      keyword_density: 3.1,
      readability_score: 'Excellent',
      competition_level: 'Low',
      content_grade: 'A',
      optimization_suggestions: ['Test different headline variations for conversion rate'],
      related_keywords: ['summer sale', 'discount', 'limited offer'],
      headings: ['Headline', 'Sub-headline', 'Benefits', 'Call to Action'],
    },
    graphicData: null,
  },
]

// =====================================================
// HELPER COMPONENTS
// =====================================================
function CircularScore({ score, size = 120 }: { score: number; size?: number }) {
  const radius = (size - 12) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="hsl(var(--muted))"
          strokeWidth="8"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          className={getScoreRingColor(score)}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.8s ease-in-out' }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className={`text-3xl font-bold tracking-tight ${getScoreColor(score)}`}>{score}</span>
        <span className="text-xs text-muted-foreground">/ 100</span>
      </div>
    </div>
  )
}

function MetricTile({ label, value, icon }: { label: string; value: string | number; icon: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-card/80 backdrop-blur-sm p-4 flex items-center gap-3">
      <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-secondary text-muted-foreground shrink-0">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground truncate">{label}</p>
        <p className="text-sm font-semibold text-foreground truncate">{String(value)}</p>
      </div>
    </div>
  )
}

function NavItem({
  icon,
  label,
  active,
  onClick,
}: {
  icon: React.ReactNode
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${active ? 'bg-primary text-primary-foreground shadow-md' : 'text-muted-foreground hover:bg-secondary hover:text-foreground'}`}
    >
      {icon}
      <span>{label}</span>
    </button>
  )
}

function TagInput({
  tags,
  onAdd,
  onRemove,
  placeholder,
}: {
  tags: string[]
  onAdd: (tag: string) => void
  onRemove: (idx: number) => void
  placeholder: string
}) {
  const [inputVal, setInputVal] = useState('')

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && inputVal.trim()) {
      e.preventDefault()
      onAdd(inputVal.trim())
      setInputVal('')
    }
  }

  return (
    <div className="rounded-xl border border-border bg-card/80 backdrop-blur-sm p-2 min-h-[44px] flex flex-wrap items-center gap-2 focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/20 transition-all">
      {tags.map((tag, idx) => (
        <span
          key={idx}
          className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20"
        >
          {tag}
          <button onClick={() => onRemove(idx)} className="ml-0.5 hover:text-destructive transition-colors">
            <FiX className="w-3 h-3" />
          </button>
        </span>
      ))}
      <input
        type="text"
        value={inputVal}
        onChange={(e) => setInputVal(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={tags.length === 0 ? placeholder : 'Add more...'}
        className="flex-1 min-w-[120px] bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none px-1 py-1"
      />
    </div>
  )
}

function SelectDropdown({
  value,
  onChange,
  options,
  placeholder,
}: {
  value: string
  onChange: (val: string) => void
  options: string[]
  placeholder: string
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between rounded-xl border border-border bg-card/80 backdrop-blur-sm px-4 py-2.5 text-sm text-foreground hover:border-primary/40 transition-colors"
      >
        <span className={value ? 'text-foreground' : 'text-muted-foreground'}>{value || placeholder}</span>
        <FiChevronDown className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute z-50 mt-1 w-full rounded-xl border border-border bg-card shadow-lg overflow-hidden">
          {options.map((opt) => (
            <button
              key={opt}
              onClick={() => {
                onChange(opt)
                setOpen(false)
              }}
              className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${value === opt ? 'bg-primary/10 text-primary font-medium' : 'text-foreground hover:bg-secondary'}`}
            >
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function StatusPill({ status }: { status: string }) {
  const colors: Record<string, string> = {
    Published: 'bg-green-100 text-green-700 border-green-200',
    Draft: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    Generating: 'bg-blue-100 text-blue-700 border-blue-200',
  }
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${colors[status] ?? 'bg-muted text-muted-foreground border-border'}`}>
      {status}
    </span>
  )
}

function ImageSkeleton() {
  return (
    <div className="rounded-xl border border-border bg-muted/50 h-64 flex items-center justify-center animate-pulse">
      <FiImage className="w-12 h-12 text-muted-foreground/40" />
    </div>
  )
}

// =====================================================
// MAIN PAGE COMPONENT
// =====================================================
export default function Page() {
  // Screen state
  const [screen, setScreen] = useState<ScreenType>('dashboard')
  const [showSampleData, setShowSampleData] = useState(false)

  // Content brief form
  const [topic, setTopic] = useState('')
  const [keywords, setKeywords] = useState<string[]>([])
  const [contentType, setContentType] = useState('')
  const [tone, setTone] = useState('')
  const [notes, setNotes] = useState('')

  // Settings
  const [settings, setSettings] = useState<AppSettings>({
    defaultTone: 'Professional',
    contentLength: 1500,
    brandVoice: '',
  })
  const [settingsSaved, setSettingsSaved] = useState(false)

  // Projects
  const [projects, setProjects] = useState<ContentProject[]>([])
  const [currentProject, setCurrentProject] = useState<ContentProject | null>(null)

  // Loading and status
  const [contentLoading, setContentLoading] = useState(false)
  const [graphicLoading, setGraphicLoading] = useState(false)
  const [contentError, setContentError] = useState('')
  const [graphicError, setGraphicError] = useState('')
  const [contentSuccess, setContentSuccess] = useState('')

  // Graphic style input
  const [styleDirection, setStyleDirection] = useState('')

  // Edit mode
  const [editMode, setEditMode] = useState(false)
  const [editedContent, setEditedContent] = useState('')

  // Active agent
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Suggestion checks
  const [checkedSuggestions, setCheckedSuggestions] = useState<Record<string, boolean>>({})

  // Content types and tones
  const contentTypes = ['Blog Post', 'Social Media Post', 'Ad Copy', 'Email Newsletter', 'Landing Page']
  const tones = ['Professional', 'Casual', 'Persuasive', 'Informative', 'Conversational', 'Formal']

  // Effective projects
  const effectiveProjects = useMemo(() => {
    return showSampleData ? [...SAMPLE_PROJECTS, ...projects] : projects
  }, [showSampleData, projects])

  // Date helper
  const [dateStr, setDateStr] = useState('')
  useEffect(() => {
    setDateStr(new Date().toISOString().split('T')[0])
  }, [])

  // Sample data population
  useEffect(() => {
    if (showSampleData && !topic) {
      setTopic('How AI is Revolutionizing Customer Experience in E-Commerce')
      setKeywords(['AI customer experience', 'e-commerce personalization', 'machine learning retail'])
      setContentType('Blog Post')
      setTone('Informative')
      setNotes('Focus on practical examples and case studies. Target audience: marketing managers at mid-size e-commerce companies.')
    }
    if (!showSampleData && topic === 'How AI is Revolutionizing Customer Experience in E-Commerce') {
      setTopic('')
      setKeywords([])
      setContentType('')
      setTone('')
      setNotes('')
    }
  }, [showSampleData])

  // Generate content handler
  const handleGenerateContent = useCallback(async () => {
    if (!topic.trim()) {
      setContentError('Please enter a topic to generate content.')
      return
    }
    setContentLoading(true)
    setContentError('')
    setContentSuccess('')
    setActiveAgentId(CONTENT_ORCHESTRATOR_ID)

    const message = `Topic: ${topic}\nTarget Keywords: ${keywords.join(', ')}\nContent Type: ${contentType || 'Blog Post'}\nTone: ${tone || settings.defaultTone}\nAdditional Notes: ${notes}\nPreferred Length: ${settings.contentLength} words\nBrand Voice: ${settings.brandVoice}`

    try {
      const result = await callAIAgent(message, CONTENT_ORCHESTRATOR_ID)
      setActiveAgentId(null)

      if (result.success) {
        const data = result?.response?.result as ContentData
        const newProject: ContentProject = {
          id: `project-${Date.now()}`,
          title: data?.article_title || topic,
          contentType: contentType || 'Blog Post',
          seoScore: data?.seo_score ?? 0,
          date: dateStr,
          status: 'Draft',
          data: {
            article_title: data?.article_title ?? '',
            article_content: data?.article_content ?? '',
            meta_description: data?.meta_description ?? '',
            word_count: data?.word_count ?? 0,
            seo_score: data?.seo_score ?? 0,
            keyword_density: data?.keyword_density ?? 0,
            readability_score: data?.readability_score ?? 'N/A',
            competition_level: data?.competition_level ?? 'N/A',
            content_grade: data?.content_grade ?? 'N/A',
            optimization_suggestions: Array.isArray(data?.optimization_suggestions) ? data.optimization_suggestions : [],
            related_keywords: Array.isArray(data?.related_keywords) ? data.related_keywords : [],
            headings: Array.isArray(data?.headings) ? data.headings : [],
          },
          graphicData: null,
        }
        setProjects((prev) => [newProject, ...prev])
        setCurrentProject(newProject)
        setEditedContent(data?.article_content ?? '')
        setCheckedSuggestions({})
        setContentSuccess('Content generated successfully!')
        setScreen('output')
        setTopic('')
        setKeywords([])
        setContentType('')
        setTone('')
        setNotes('')
      } else {
        setContentError(result?.error || result?.response?.message || 'Content generation failed. Please try again.')
      }
    } catch {
      setContentError('An unexpected error occurred. Please try again.')
      setActiveAgentId(null)
    }

    setContentLoading(false)
  }, [topic, keywords, contentType, tone, notes, settings, dateStr])

  // Generate graphic handler
  const handleGenerateGraphic = useCallback(async () => {
    if (!currentProject) return
    setGraphicLoading(true)
    setGraphicError('')
    setActiveAgentId(GRAPHIC_GENERATOR_ID)

    const articleTitle = currentProject.data?.article_title || currentProject.title
    const articleContent = currentProject.data?.article_content || ''
    const message = `Create a hero image for an article titled "${articleTitle}". Style direction: ${styleDirection || 'modern and professional'}. Content context: ${articleContent.substring(0, 500)}`

    try {
      const result = await callAIAgent(message, GRAPHIC_GENERATOR_ID)
      setActiveAgentId(null)

      if (result.success) {
        const imageFiles = Array.isArray(result?.module_outputs?.artifact_files) ? result.module_outputs.artifact_files : []
        const imageUrl = imageFiles.length > 0 ? (imageFiles[0]?.file_url ?? '') : ''
        const data = result?.response?.result as Record<string, string>

        const gData: GraphicData = {
          image_description: data?.image_description ?? '',
          style_applied: data?.style_applied ?? '',
          design_notes: data?.design_notes ?? '',
          image_url: imageUrl,
        }

        setCurrentProject((prev) => prev ? { ...prev, graphicData: gData } : prev)
        setProjects((prev) =>
          prev.map((p) => (p.id === currentProject.id ? { ...p, graphicData: gData } : p))
        )
      } else {
        setGraphicError(result?.error || result?.response?.message || 'Graphic generation failed. Please try again.')
      }
    } catch {
      setGraphicError('An unexpected error occurred. Please try again.')
      setActiveAgentId(null)
    }

    setGraphicLoading(false)
  }, [currentProject, styleDirection])

  // View project
  const handleViewProject = useCallback((project: ContentProject) => {
    setCurrentProject(project)
    setEditedContent(project.data?.article_content ?? '')
    setCheckedSuggestions({})
    setEditMode(false)
    setGraphicError('')
    setScreen('output')
  }, [])

  // Toggle suggestion
  const toggleSuggestion = useCallback((idx: number) => {
    setCheckedSuggestions((prev) => ({ ...prev, [idx]: !prev[idx] }))
  }, [])

  // Copy
  const handleCopy = useCallback(() => {
    const text = editMode ? editedContent : (currentProject?.data?.article_content ?? '')
    if (text) {
      navigator.clipboard.writeText(text).catch(() => {})
    }
  }, [editMode, editedContent, currentProject])

  // =====================================================
  // RENDER: SIDEBAR
  // =====================================================
  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar */}
      <aside className="w-[260px] shrink-0 h-screen sticky top-0 flex flex-col border-r border-border bg-[hsl(30,38%,95%)] overflow-y-auto">
        {/* Brand */}
        <div className="p-6 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shadow-md">
              <FiZap className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight text-foreground font-serif">Marketing</h1>
              <p className="text-xs text-muted-foreground font-medium">Command Center</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 space-y-1">
          <p className="px-4 py-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Workspace</p>
          <NavItem
            icon={<FiGrid className="w-4 h-4" />}
            label="Dashboard"
            active={screen === 'dashboard'}
            onClick={() => setScreen('dashboard')}
          />
          <NavItem
            icon={<FiFileText className="w-4 h-4" />}
            label="Content Output"
            active={screen === 'output'}
            onClick={() => { if (currentProject) setScreen('output') }}
          />
          <NavItem
            icon={<FiSettings className="w-4 h-4" />}
            label="Settings"
            active={screen === 'settings'}
            onClick={() => setScreen('settings')}
          />
        </nav>

        {/* Agent Status */}
        <div className="p-4 m-3 rounded-xl bg-card/80 border border-border">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-3">Active Agents</p>
          <div className="space-y-2.5">
            <div className="flex items-center gap-2.5">
              <div className={`w-2 h-2 rounded-full shrink-0 ${activeAgentId === CONTENT_ORCHESTRATOR_ID ? 'bg-green-500 animate-pulse' : 'bg-muted-foreground/30'}`} />
              <div className="min-w-0">
                <p className="text-xs font-medium text-foreground truncate">Content Orchestrator</p>
                <p className="text-[10px] text-muted-foreground">Manager (Writer + SEO)</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <div className={`w-2 h-2 rounded-full shrink-0 ${activeAgentId === GRAPHIC_GENERATOR_ID ? 'bg-green-500 animate-pulse' : 'bg-muted-foreground/30'}`} />
              <div className="min-w-0">
                <p className="text-xs font-medium text-foreground truncate">Graphic Generator</p>
                <p className="text-[10px] text-muted-foreground">Image creation</p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 overflow-y-auto">
        <div className="max-w-6xl mx-auto p-6 lg:p-8">

          {/* ===== DASHBOARD SCREEN ===== */}
          {screen === 'dashboard' && (
            <div className="space-y-8">
              {/* Header */}
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight text-foreground font-serif">Dashboard</h2>
                  <p className="text-sm text-muted-foreground mt-1">Create and manage your marketing content</p>
                </div>
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2.5 cursor-pointer select-none">
                    <span className="text-xs font-medium text-muted-foreground">Sample Data</span>
                    <div
                      role="switch"
                      aria-checked={showSampleData}
                      tabIndex={0}
                      onClick={() => setShowSampleData(!showSampleData)}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setShowSampleData(!showSampleData) } }}
                      className={`relative w-10 h-[22px] rounded-full transition-colors duration-200 cursor-pointer ${showSampleData ? 'bg-primary' : 'bg-muted'}`}
                    >
                      <div className={`absolute top-[3px] w-4 h-4 rounded-full bg-white shadow-sm transition-all duration-200 ${showSampleData ? 'left-[22px]' : 'left-[3px]'}`} />
                    </div>
                  </label>
                </div>
              </div>

              {/* Content Brief Form */}
              <div className="rounded-2xl border border-white/20 bg-card/75 backdrop-blur-[16px] shadow-md p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                    <FiBookOpen className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-foreground tracking-tight">Content Brief</h3>
                    <p className="text-xs text-muted-foreground">Fill in the details to generate optimized content</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  {/* Topic */}
                  <div className="lg:col-span-2">
                    <label className="block text-xs font-semibold text-foreground mb-1.5">Topic *</label>
                    <input
                      type="text"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      placeholder="Enter your content topic..."
                      className="w-full rounded-xl border border-border bg-card/80 backdrop-blur-sm px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all"
                    />
                  </div>

                  {/* Keywords */}
                  <div className="lg:col-span-2">
                    <label className="block text-xs font-semibold text-foreground mb-1.5">
                      Target Keywords
                      <span className="font-normal text-muted-foreground ml-1">(press Enter to add)</span>
                    </label>
                    <TagInput
                      tags={keywords}
                      onAdd={(tag) => setKeywords((prev) => [...prev, tag])}
                      onRemove={(idx) => setKeywords((prev) => prev.filter((_, i) => i !== idx))}
                      placeholder="Type a keyword and press Enter..."
                    />
                  </div>

                  {/* Content Type */}
                  <div>
                    <label className="block text-xs font-semibold text-foreground mb-1.5">Content Type</label>
                    <SelectDropdown
                      value={contentType}
                      onChange={setContentType}
                      options={contentTypes}
                      placeholder="Select content type..."
                    />
                  </div>

                  {/* Tone */}
                  <div>
                    <label className="block text-xs font-semibold text-foreground mb-1.5">Tone</label>
                    <SelectDropdown
                      value={tone || settings.defaultTone}
                      onChange={setTone}
                      options={tones}
                      placeholder="Select tone..."
                    />
                  </div>

                  {/* Notes */}
                  <div className="lg:col-span-2">
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-semibold text-foreground">Additional Notes</label>
                      <span className="text-[10px] text-muted-foreground">{notes.length} / 500</span>
                    </div>
                    <textarea
                      value={notes}
                      onChange={(e) => { if (e.target.value.length <= 500) setNotes(e.target.value) }}
                      placeholder="Any specific instructions, target audience, or brand guidelines..."
                      rows={3}
                      className="w-full rounded-xl border border-border bg-card/80 backdrop-blur-sm px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all resize-none"
                    />
                  </div>
                </div>

                {/* Inline status messages */}
                {contentError && (
                  <div className="mt-4 flex items-center gap-2 text-destructive text-sm">
                    <FiAlertCircle className="w-4 h-4 shrink-0" />
                    <span>{contentError}</span>
                  </div>
                )}
                {contentSuccess && (
                  <div className="mt-4 flex items-center gap-2 text-green-600 text-sm">
                    <FiCheckCircle className="w-4 h-4 shrink-0" />
                    <span>{contentSuccess}</span>
                  </div>
                )}

                {/* Generate CTA */}
                <div className="mt-6">
                  <button
                    onClick={handleGenerateContent}
                    disabled={contentLoading}
                    className="inline-flex items-center gap-2.5 px-8 py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-sm shadow-md hover:shadow-lg hover:brightness-105 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {contentLoading ? (
                      <>
                        <FiLoader className="w-4 h-4 animate-spin" />
                        <span>Generating Content...</span>
                      </>
                    ) : (
                      <>
                        <FiZap className="w-4 h-4" />
                        <span>Generate Content</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Past Projects Table */}
              <div className="rounded-2xl border border-white/20 bg-card/75 backdrop-blur-[16px] shadow-md overflow-hidden">
                <div className="flex items-center justify-between p-6 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                      <FiLayers className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-foreground tracking-tight">Content Projects</h3>
                      <p className="text-xs text-muted-foreground">{effectiveProjects.length} total projects</p>
                    </div>
                  </div>
                </div>

                {effectiveProjects.length === 0 ? (
                  <div className="px-6 pb-8 text-center">
                    <div className="w-14 h-14 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-3">
                      <FiFileText className="w-7 h-7 text-muted-foreground/50" />
                    </div>
                    <p className="text-sm font-medium text-foreground">No projects yet</p>
                    <p className="text-xs text-muted-foreground mt-1">Create your first content piece to get started</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-t border-border">
                          <th className="text-left text-[10px] uppercase tracking-wider font-semibold text-muted-foreground px-6 py-3">Title</th>
                          <th className="text-left text-[10px] uppercase tracking-wider font-semibold text-muted-foreground px-4 py-3">Type</th>
                          <th className="text-left text-[10px] uppercase tracking-wider font-semibold text-muted-foreground px-4 py-3">SEO Score</th>
                          <th className="text-left text-[10px] uppercase tracking-wider font-semibold text-muted-foreground px-4 py-3">Date</th>
                          <th className="text-left text-[10px] uppercase tracking-wider font-semibold text-muted-foreground px-4 py-3">Status</th>
                          <th className="text-right text-[10px] uppercase tracking-wider font-semibold text-muted-foreground px-6 py-3">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {effectiveProjects.map((project) => (
                          <tr key={project.id} className="border-t border-border/50 hover:bg-secondary/30 transition-colors">
                            <td className="px-6 py-3.5">
                              <p className="text-sm font-medium text-foreground truncate max-w-[280px]">{project.title}</p>
                            </td>
                            <td className="px-4 py-3.5">
                              <span className="text-xs text-muted-foreground">{project.contentType}</span>
                            </td>
                            <td className="px-4 py-3.5">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getScoreBg(project.seoScore)}`}>
                                {project.seoScore}
                              </span>
                            </td>
                            <td className="px-4 py-3.5">
                              <span className="text-xs text-muted-foreground">{project.date}</span>
                            </td>
                            <td className="px-4 py-3.5">
                              <StatusPill status={project.status} />
                            </td>
                            <td className="px-6 py-3.5 text-right">
                              <button
                                onClick={() => handleViewProject(project)}
                                className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:text-primary/80 transition-colors"
                              >
                                <FiEye className="w-3.5 h-3.5" />
                                View
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ===== OUTPUT SCREEN ===== */}
          {screen === 'output' && (
            <>
              {!currentProject ? (
                <div className="flex flex-col items-center justify-center h-96 text-center">
                  <FiFileText className="w-16 h-16 text-muted-foreground/30 mb-4" />
                  <p className="text-lg font-semibold text-foreground">No content selected</p>
                  <p className="text-sm text-muted-foreground mt-1 mb-4">Generate or select a content project to view results</p>
                  <button
                    onClick={() => setScreen('dashboard')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-medium shadow-md hover:shadow-lg transition-all"
                  >
                    <FiArrowLeft className="w-4 h-4" />
                    Back to Dashboard
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Top bar */}
                  <div className="flex items-center justify-between flex-wrap gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <button
                        onClick={() => setScreen('dashboard')}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-all shrink-0"
                      >
                        <FiArrowLeft className="w-4 h-4" />
                        Dashboard
                      </button>
                      <FiChevronRight className="w-3 h-3 text-muted-foreground/40 shrink-0" />
                      <h2 className="text-lg font-bold tracking-tight text-foreground font-serif truncate">
                        {currentProject.data?.article_title || currentProject.title}
                      </h2>
                    </div>
                    <button
                      onClick={() => {
                        setCurrentProject(null)
                        setEditMode(false)
                        setGraphicError('')
                        setScreen('dashboard')
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium text-foreground bg-secondary hover:bg-secondary/80 transition-all shrink-0"
                    >
                      <FiPlus className="w-4 h-4" />
                      New Content
                    </button>
                  </div>

                  {/* Two column layout */}
                  <div className="flex flex-col lg:flex-row gap-6">
                    {/* Left: Article Content */}
                    <div className="lg:w-[65%] space-y-4">
                      {/* Article card */}
                      <div className="rounded-2xl border border-white/20 bg-card/75 backdrop-blur-[16px] shadow-md">
                        <div className="flex items-center justify-between p-5 border-b border-border/50">
                          <div className="flex items-center gap-2">
                            <FiFileText className="w-4 h-4 text-primary" />
                            <span className="text-sm font-semibold text-foreground">Article Content</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground px-2 py-1 rounded-md bg-muted/50">{currentProject.data?.word_count ?? 0} words</span>
                            <button
                              onClick={handleCopy}
                              className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-all"
                              title="Copy content"
                            >
                              <FiCopy className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => {
                                setEditMode(!editMode)
                                if (!editMode) setEditedContent(currentProject.data?.article_content ?? '')
                              }}
                              className={`p-2 rounded-lg transition-all ${editMode ? 'text-primary bg-primary/10' : 'text-muted-foreground hover:text-foreground hover:bg-secondary'}`}
                              title={editMode ? 'Exit edit mode' : 'Edit content'}
                            >
                              <FiEdit className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                        <div className="p-5">
                          <h2 className="text-xl font-bold text-foreground tracking-tight mb-4 font-serif">
                            {currentProject.data?.article_title || 'Untitled'}
                          </h2>
                          {editMode ? (
                            <textarea
                              value={editedContent}
                              onChange={(e) => setEditedContent(e.target.value)}
                              className="w-full min-h-[400px] rounded-xl border border-border bg-card/80 backdrop-blur-sm px-4 py-3 text-sm text-foreground outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all resize-y leading-relaxed font-sans"
                            />
                          ) : (
                            <div className="max-w-none">
                              {renderMarkdown(currentProject.data?.article_content ?? '')}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Meta Description */}
                      {(currentProject.data?.meta_description ?? '') !== '' && (
                        <div className="rounded-xl border border-border bg-muted/30 p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <FiSearch className="w-3.5 h-3.5 text-muted-foreground" />
                            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Meta Description</span>
                          </div>
                          <p className="text-sm text-foreground leading-relaxed">{currentProject.data?.meta_description}</p>
                        </div>
                      )}

                      {/* Headings Structure */}
                      {Array.isArray(currentProject.data?.headings) && currentProject.data.headings.length > 0 && (
                        <div className="rounded-xl border border-border bg-card/50 p-4">
                          <div className="flex items-center gap-2 mb-3">
                            <FiLayers className="w-3.5 h-3.5 text-muted-foreground" />
                            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Content Structure</span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {currentProject.data.headings.map((h, i) => (
                              <span key={i} className="inline-flex items-center px-3 py-1 rounded-full text-xs bg-secondary text-foreground border border-border">
                                {h}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Right: SEO Scorecard */}
                    <div className="lg:w-[35%] space-y-4">
                      {/* SEO Score */}
                      <div className="rounded-2xl border border-white/20 bg-card/75 backdrop-blur-[16px] shadow-md p-5">
                        <div className="flex items-center gap-2 mb-4">
                          <FiTrendingUp className="w-4 h-4 text-primary" />
                          <span className="text-sm font-semibold text-foreground">SEO Score</span>
                        </div>
                        <div className="flex justify-center">
                          <CircularScore score={currentProject.data?.seo_score ?? 0} />
                        </div>
                      </div>

                      {/* Metrics */}
                      <div className="grid grid-cols-1 gap-3">
                        <MetricTile
                          label="Keyword Density"
                          value={`${currentProject.data?.keyword_density ?? 0}%`}
                          icon={<FiTarget className="w-4 h-4" />}
                        />
                        <MetricTile
                          label="Readability"
                          value={currentProject.data?.readability_score ?? 'N/A'}
                          icon={<FiBookOpen className="w-4 h-4" />}
                        />
                        <MetricTile
                          label="Competition Level"
                          value={currentProject.data?.competition_level ?? 'N/A'}
                          icon={<FiBarChart2 className="w-4 h-4" />}
                        />
                        <MetricTile
                          label="Content Grade"
                          value={currentProject.data?.content_grade ?? 'N/A'}
                          icon={<FiStar className="w-4 h-4" />}
                        />
                      </div>

                      {/* Optimization Suggestions */}
                      {Array.isArray(currentProject.data?.optimization_suggestions) && currentProject.data.optimization_suggestions.length > 0 && (
                        <div className="rounded-2xl border border-white/20 bg-card/75 backdrop-blur-[16px] shadow-md p-5">
                          <div className="flex items-center gap-2 mb-4">
                            <FiCheckCircle className="w-4 h-4 text-primary" />
                            <span className="text-sm font-semibold text-foreground">Optimization Tips</span>
                          </div>
                          <div className="space-y-2.5">
                            {currentProject.data.optimization_suggestions.map((s, i) => (
                              <button
                                key={i}
                                type="button"
                                className="flex items-start gap-3 w-full text-left"
                                onClick={() => toggleSuggestion(i)}
                              >
                                <div className={`w-5 h-5 rounded-md border-2 shrink-0 mt-0.5 flex items-center justify-center transition-all ${checkedSuggestions[i] ? 'bg-primary border-primary' : 'border-border hover:border-primary/40'}`}>
                                  {checkedSuggestions[i] && <FiCheck className="w-3 h-3 text-primary-foreground" />}
                                </div>
                                <span className={`text-sm leading-relaxed transition-all ${checkedSuggestions[i] ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                                  {s}
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Related Keywords */}
                      {Array.isArray(currentProject.data?.related_keywords) && currentProject.data.related_keywords.length > 0 && (
                        <div className="rounded-2xl border border-white/20 bg-card/75 backdrop-blur-[16px] shadow-md p-5">
                          <div className="flex items-center gap-2 mb-3">
                            <FiTag className="w-4 h-4 text-primary" />
                            <span className="text-sm font-semibold text-foreground">Related Keywords</span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {currentProject.data.related_keywords.map((kw, i) => (
                              <span key={i} className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20">
                                {kw}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Graphic Generation Section */}
                  <div className="rounded-2xl border border-white/20 bg-card/75 backdrop-blur-[16px] shadow-md p-6">
                    <div className="flex items-center gap-3 mb-5">
                      <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                        <FiImage className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-foreground tracking-tight">Hero Graphic</h3>
                        <p className="text-xs text-muted-foreground">Generate a custom image for your content</p>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 mb-5">
                      <input
                        type="text"
                        value={styleDirection}
                        onChange={(e) => setStyleDirection(e.target.value)}
                        placeholder="Describe the style: e.g., modern, minimalist, vibrant..."
                        className="flex-1 rounded-xl border border-border bg-card/80 backdrop-blur-sm px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all"
                      />
                      <button
                        onClick={handleGenerateGraphic}
                        disabled={graphicLoading}
                        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm shadow-md hover:shadow-lg hover:brightness-105 transition-all disabled:opacity-60 disabled:cursor-not-allowed shrink-0"
                      >
                        {graphicLoading ? (
                          <>
                            <FiLoader className="w-4 h-4 animate-spin" />
                            <span>Generating...</span>
                          </>
                        ) : (
                          <>
                            <FiImage className="w-4 h-4" />
                            <span>Generate Graphic</span>
                          </>
                        )}
                      </button>
                    </div>

                    {graphicError && (
                      <div className="mb-4 flex items-center gap-2 text-destructive text-sm">
                        <FiAlertCircle className="w-4 h-4 shrink-0" />
                        <span>{graphicError}</span>
                      </div>
                    )}

                    {graphicLoading && <ImageSkeleton />}

                    {currentProject.graphicData && !graphicLoading && (
                      <div className="space-y-4">
                        {currentProject.graphicData.image_url ? (
                          <div className="rounded-xl border border-border overflow-hidden bg-muted/20">
                            <img
                              src={currentProject.graphicData.image_url}
                              alt={currentProject.graphicData.image_description || 'Generated graphic'}
                              className="w-full max-h-[400px] object-contain bg-muted/10"
                            />
                            <div className="flex items-center justify-between p-3 border-t border-border/50 bg-card/50">
                              <span className="text-xs text-muted-foreground">Generated Image</span>
                              <div className="flex items-center gap-2">
                                <a
                                  href={currentProject.graphicData.image_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-foreground bg-secondary hover:bg-secondary/80 transition-all"
                                >
                                  <FiDownload className="w-3.5 h-3.5" />
                                  Download
                                </a>
                                <button
                                  onClick={handleGenerateGraphic}
                                  disabled={graphicLoading}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-foreground bg-secondary hover:bg-secondary/80 transition-all disabled:opacity-60"
                                >
                                  <FiRefreshCw className="w-3.5 h-3.5" />
                                  Regenerate
                                </button>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="rounded-xl border border-border bg-muted/30 p-6 text-center">
                            <FiImage className="w-10 h-10 text-muted-foreground/40 mx-auto mb-2" />
                            <p className="text-sm text-muted-foreground">No image URL returned. Try regenerating.</p>
                          </div>
                        )}

                        {/* Graphic metadata */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          {(currentProject.graphicData.image_description ?? '') !== '' && (
                            <div className="rounded-xl border border-border bg-card/50 p-3">
                              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">Description</p>
                              <p className="text-xs text-foreground leading-relaxed">{currentProject.graphicData.image_description}</p>
                            </div>
                          )}
                          {(currentProject.graphicData.style_applied ?? '') !== '' && (
                            <div className="rounded-xl border border-border bg-card/50 p-3">
                              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">Style Applied</p>
                              <p className="text-xs text-foreground leading-relaxed">{currentProject.graphicData.style_applied}</p>
                            </div>
                          )}
                          {(currentProject.graphicData.design_notes ?? '') !== '' && (
                            <div className="rounded-xl border border-border bg-card/50 p-3">
                              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">Design Notes</p>
                              <p className="text-xs text-foreground leading-relaxed">{currentProject.graphicData.design_notes}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          )}

          {/* ===== SETTINGS SCREEN ===== */}
          {screen === 'settings' && (
            <div className="max-w-2xl space-y-8">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-foreground font-serif">Settings</h2>
                <p className="text-sm text-muted-foreground mt-1">Configure default preferences for content generation</p>
              </div>

              <div className="rounded-2xl border border-white/20 bg-card/75 backdrop-blur-[16px] shadow-md p-6 space-y-6">
                {/* Default Tone */}
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5">Default Tone</label>
                  <SelectDropdown
                    value={settings.defaultTone}
                    onChange={(val) => setSettings((prev) => ({ ...prev, defaultTone: val }))}
                    options={tones}
                    placeholder="Select default tone..."
                  />
                </div>

                {/* Content Length */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-semibold text-foreground">Preferred Content Length</label>
                    <span className="text-xs font-semibold text-primary">{settings.contentLength} words</span>
                  </div>
                  <input
                    type="range"
                    min={500}
                    max={3000}
                    step={100}
                    value={settings.contentLength}
                    onChange={(e) => setSettings((prev) => ({ ...prev, contentLength: parseInt(e.target.value) }))}
                    className="w-full h-2 rounded-full appearance-none cursor-pointer bg-muted accent-[hsl(24,95%,53%)]"
                  />
                  <div className="flex justify-between mt-1">
                    <span className="text-[10px] text-muted-foreground">500</span>
                    <span className="text-[10px] text-muted-foreground">3000</span>
                  </div>
                </div>

                {/* Brand Voice */}
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5">Brand Voice Notes</label>
                  <textarea
                    value={settings.brandVoice}
                    onChange={(e) => setSettings((prev) => ({ ...prev, brandVoice: e.target.value }))}
                    placeholder="Describe your brand voice, style guidelines, or any specific instructions..."
                    rows={4}
                    className="w-full rounded-xl border border-border bg-card/80 backdrop-blur-sm px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all resize-none"
                  />
                </div>

                {/* Save */}
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => {
                      setSettingsSaved(true)
                      setTimeout(() => setSettingsSaved(false), 3000)
                    }}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm shadow-md hover:shadow-lg hover:brightness-105 transition-all"
                  >
                    <FiCheck className="w-4 h-4" />
                    Save Settings
                  </button>
                  {settingsSaved && (
                    <span className="text-sm text-green-600 flex items-center gap-1.5">
                      <FiCheckCircle className="w-4 h-4" />
                      Settings saved successfully
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  )
}
