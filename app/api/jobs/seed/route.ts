import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase credentials')
}

const supabase = createClient(supabaseUrl, supabaseKey)

const SAMPLE_JOBS = [
  {
    title: 'Senior Full-Stack Developer',
    company: 'Tech Innovations Inc',
    description: 'We are looking for an experienced Full-Stack Developer to join our growing team. You will work on modern web applications using React, Node.js, and PostgreSQL.',
    required_skills: ['React', 'Node.js', 'PostgreSQL', 'TypeScript', 'REST APIs'],
    location: 'San Francisco, CA',
    job_type: 'Full-time',
    salary_range: '$120,000 - $160,000',
  },
  {
    title: 'Frontend Developer',
    company: 'Digital Solutions LLC',
    description: 'Join our frontend team to build beautiful and responsive user interfaces. Experience with React, Vue, or Angular required.',
    required_skills: ['React', 'CSS', 'JavaScript', 'HTML', 'UI/UX'],
    location: 'Remote',
    job_type: 'Full-time',
    salary_range: '$100,000 - $130,000',
  },
  {
    title: 'Backend Engineer',
    company: 'Cloud Systems Corp',
    description: 'Help us build scalable backend systems. Experience with microservices, databases, and cloud platforms is essential.',
    required_skills: ['Python', 'AWS', 'PostgreSQL', 'Docker', 'Kubernetes'],
    location: 'New York, NY',
    job_type: 'Full-time',
    salary_range: '$110,000 - $150,000',
  },
  {
    title: 'DevOps Engineer',
    company: 'Infrastructure Experts',
    description: 'We need a DevOps engineer to manage our cloud infrastructure and CI/CD pipelines.',
    required_skills: ['Docker', 'Kubernetes', 'AWS', 'CI/CD', 'Linux'],
    location: 'Remote',
    job_type: 'Full-time',
    salary_range: '$115,000 - $155,000',
  },
  {
    title: 'Data Scientist',
    company: 'Analytics Pro',
    description: 'Join our data team to work on machine learning models and data analysis projects.',
    required_skills: ['Python', 'Machine Learning', 'SQL', 'TensorFlow', 'Data Analysis'],
    location: 'Boston, MA',
    job_type: 'Full-time',
    salary_range: '$120,000 - $160,000',
  },
  {
    title: 'Mobile App Developer',
    company: 'AppCraft Studios',
    description: 'Create amazing mobile experiences using React Native or Flutter.',
    required_skills: ['React Native', 'JavaScript', 'Mobile Development', 'APIs', 'Git'],
    location: 'Austin, TX',
    job_type: 'Full-time',
    salary_range: '$105,000 - $140,000',
  },
  {
    title: 'QA Engineer',
    company: 'Quality Assurance Plus',
    description: 'Ensure our products meet the highest quality standards through comprehensive testing.',
    required_skills: ['Testing', 'Automation', 'JavaScript', 'Selenium', 'SQL'],
    location: 'Remote',
    job_type: 'Full-time',
    salary_range: '$85,000 - $110,000',
  },
  {
    title: 'Solutions Architect',
    company: 'Enterprise Software Co',
    description: 'Design and implement cloud solutions for enterprise clients.',
    required_skills: ['Cloud Architecture', 'AWS', 'Azure', 'System Design', 'Leadership'],
    location: 'Seattle, WA',
    job_type: 'Full-time',
    salary_range: '$130,000 - $170,000',
  },
]

export async function POST() {
  try {
    // Check if jobs already exist
    const { count } = await supabase
      .from('jobs')
      .select('*', { count: 'exact', head: true })

    if (count && count > 0) {
      return NextResponse.json(
        { message: 'Jobs already seeded', count },
        { status: 200 }
      )
    }

    // Insert sample jobs
    const { data, error } = await supabase
      .from('jobs')
      .insert(SAMPLE_JOBS)
      .select()

    if (error) {
      return NextResponse.json(
        { error: 'Failed to seed jobs' },
        { status: 500 }
      )
    }

    return NextResponse.json(
      { message: 'Jobs seeded successfully', count: data.length },
      { status: 201 }
    )
  } catch (error) {
    console.error('Seeding error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
