import { useState, useEffect } from 'react';
import { Sparkles, AlertCircle } from 'lucide-react';
import CurriculumForm, { FormData } from './components/CurriculumForm';
import CurriculumDisplay from './components/CurriculumDisplay';
import CurriculumHistory from './components/CurriculumHistory';
import { Curriculum } from './lib/supabase';
import * as apiService from './services/api';

function App() {
  const [currentView, setCurrentView] = useState<'form' | 'display' | 'history'>('form');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedCurriculum, setGeneratedCurriculum] = useState<{
    curriculum: string;
    metadata: FormData;
  } | null>(null);
  const [generatedCurriculumId, setGeneratedCurriculumId] = useState<string | null>(null);
  const [savedCurricula, setSavedCurricula] = useState<Curriculum[]>([]);
  const [recentActivity, setRecentActivity] = useState<Curriculum[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    console.log('App mounted, loading data...');
    const loadData = async () => {
      try {
        await loadCurriculumHistory();
        console.log('Curriculum history loaded');
      } catch (e) {
        console.error('Error loading history:', e);
      }
      try {
        await loadRecentActivity();
        console.log('Recent activity loaded');
      } catch (e) {
        console.error('Error loading activity:', e);
      }
    };
    loadData();
  }, []);

  const loadCurriculumHistory = async () => {
    setIsLoadingHistory(true);
    try {
      console.log('Fetching saved curricula...');
      try {
        const data = await apiService.fetchSavedCurricula();
        console.log('Saved curricula fetched:', data);
        setSavedCurricula((data || []) as Curriculum[]);
      } catch (apiErr) {
        console.warn('API error, falling back to localStorage:', apiErr);
        const stored = localStorage.getItem('savedCurricula');
        const data = stored ? JSON.parse(stored) : [];
        setSavedCurricula(data);
      }
    } catch (err) {
      console.error('Error loading curriculum history:', err);
      setSavedCurricula([]);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const loadRecentActivity = async () => {
    try {
      console.log('Fetching recent activity...');
      try {
        const data = await apiService.fetchRecentActivity();
        console.log('Recent activity fetched:', data);
        setRecentActivity((data || []) as Curriculum[]);
      } catch (apiErr) {
        console.warn('API error, falling back to localStorage:', apiErr);
        const stored = localStorage.getItem('recentActivity');
        const data = stored ? JSON.parse(stored) : [];
        setRecentActivity(data);
      }
    } catch (err) {
      console.error('Error loading recent activity:', err);
      setRecentActivity([]);
    }
  };

  // Dynamically generate comprehensive curriculum content 
  const generateMockCurriculum = (formData: FormData) => {
    const skill = formData.skill.trim();
    const level = formData.educationLevel.toLowerCase();
    
    // Generate detailed learning topics based on skill and level
    const generateTopics = () => {
      const levelProgression: { [key: string]: { [key: string]: string[] } } = {
        'beginner': {
          'web development': ['HTML & CSS Fundamentals', 'JavaScript Basics', 'DOM & Events', 'Version Control with Git', 'Introduction to Frontend Frameworks', 'Basic Responsive Design'],
          'data science': ['Statistics Fundamentals', 'Data Visualization', 'Python Basics', 'Pandas Essentials', 'Data Cleaning', 'Exploratory Analysis'],
          'python': ['Syntax & Variables', 'Control Structures', 'Functions & Modules', 'Data Structures', 'File Operations', 'Error Handling'],
          'default': [`${skill} Fundamentals`, 'Core Concepts & Principles', 'Essential Tools Setup', 'Basic Project Work', 'Industry Practices Intro', 'Community Resources'],
        },
        'intermediate': {
          'web development': ['Advanced JavaScript', 'React/Vue Frameworks', 'State Management', 'Backend Integration', 'Database Design', 'Security Best Practices', 'Testing Frameworks'],
          'data science': ['Statistical Analysis', 'Machine Learning Basics', 'Feature Engineering', 'Model Development', 'Data Pipeline Creation', 'Visualization Libraries'],
          'python': ['Object-Oriented Design', 'Advanced Libraries', 'Web Frameworks', 'Database Integration', 'API Development', 'Performance Optimization'],
          'default': [`${skill} Advanced Techniques`, 'System Architecture', 'Real-World Problem Solving', 'Industry Integration', 'Performance Optimization', 'Best Practices & Patterns'],
        },
        'advanced': {
          'web development': ['Full-Stack Architecture', 'Cloud Deployment', 'Microservices', 'Performance Tuning', 'DevOps & CI/CD', 'System Design', 'Advanced Security'],
          'data science': ['Deep Learning', 'Advanced ML Models', 'Production Deployment', 'Big Data Tools', 'Model Optimization', 'Research Methodologies'],
          'python': ['Distributed Systems', 'Enterprise Architecture', 'Advanced Concurrency', 'System Optimization', 'Framework Design', 'Industry Leadership'],
          'default': [`${skill} Expert Specialization`, 'Research & Innovation', 'Enterprise Solutions', 'Team Leadership', 'Strategic Implementation', 'Future Trends'],
        },
      };
      
      return levelProgression[level]?.[skill.toLowerCase()] || levelProgression[level]?.['default'] || [];
    };

    const topics = generateTopics();
    
    // Distribute topics across semesters
    const topicsPerSemester = Math.ceil(topics.length / formData.numSemesters);
    
    // Industry-specific details
    const industryDetails: { [key: string]: { context: string; challenges: string[]; tools: string[] } } = {
      'Healthcare': {
        context: 'Focus on HIPAA compliance, patient data privacy, interoperability, and clinical decision support',
        challenges: ['Data Privacy & HIPAA Compliance', 'System Integration', 'Real-time Data Processing', 'Regulatory Requirements'],
        tools: ['EHR Systems', 'HL7/FHIR Standards', 'Database Security Tools', 'Compliance Frameworks']
      },
      'Technology': {
        context: 'Emphasis on scalability, performance, cloud-native architecture, and rapid innovation',
        challenges: ['High Scalability Demands', 'System Reliability', 'Rapid Tech Evolution', 'Global Distribution'],
        tools: ['Cloud Platforms (AWS, Azure, GCP)', 'Containerization', 'Monitoring Solutions', 'Load Balancing']
      },
      'Finance': {
        context: 'Critical focus on security, compliance, risk management, and transaction integrity',
        challenges: ['Financial Regulations', 'Security Threats', 'High Transaction Volume', 'Audit Requirements'],
        tools: ['Blockchain', 'Encryption Libraries', 'Compliance Software', 'Risk Analysis Tools']
      },
      'Education': {
        context: 'Prioritize user engagement, accessibility, scalability for diverse learners',
        challenges: ['User Engagement', 'Accessibility Compliance', 'Content Management', 'Learning Analytics'],
        tools: ['LMS Platforms', 'Learning Analytics', 'Video Streaming', 'Accessibility Tools']
      },
      'Manufacturing': {
        context: 'Integration of IoT, automation, efficiency optimization, real-time monitoring',
        challenges: ['IoT Integration', 'Downtime Minimization', 'Real-time Processing', 'Legacy System Integration'],
        tools: ['Industrial IoT', 'SCADA Systems', 'Data Analytics', 'Automation Frameworks']
      },
      'Retail': {
        context: 'Customer experience optimization, omnichannel integration, inventory management, analytics',
        challenges: ['Customer Personalization', 'Inventory Efficiency', 'Multi-channel Sync', 'Peak Load Handling'],
        tools: ['CRM Systems', 'Analytics Platforms', 'Point-of-Sale', 'Recommendation Engines']
      },
      'Media & Entertainment': {
        context: 'Content delivery, streaming optimization, user engagement, global distribution',
        challenges: ['Content Distribution', 'Real-time Streaming', 'User Engagement', 'Global Latency'],
        tools: ['CDN Services', 'Video Streaming', 'Analytics Platforms', 'Recommendation Systems']
      },
    };

    const industryInfo = industryDetails[formData.industryFocus] || {
      context: `Professional applications in the ${formData.industryFocus} sector`,
      challenges: ['Technical Challenges', 'Industry Integration', 'Scalability Issues', 'Compliance Requirements'],
      tools: ['Industry-specific Tools', 'Integration Frameworks', 'Analytics Solutions', 'Best Practice Libraries']
    };

    // Generate semester-wise content
    const semeesterContent = Array.from({ length: formData.numSemesters }, (_, i) => {
      const semNum = i + 1;
      const startIdx = (semNum - 1) * topicsPerSemester;
      const semesterTopics = topics.slice(startIdx, startIdx + topicsPerSemester);
      const progressPercentage = Math.round((semNum / formData.numSemesters) * 100);
      
      let deliverables = '';
      if (semNum === 1) {
        deliverables = `Project 1: Foundation Build - Set up development environment, create your first ${skill} application
- Document: Architecture and design decisions
- Presentation: Your learning journey and project walkthrough`;
      } else if (semNum === formData.numSemesters) {
        deliverables = `Capstone Project: ${skill} Portfolio Showcase
- Build a production-level ${skill} application solving a real-world problem
- Complete technical documentation and deployment guide
- Present to industry mentors and peers`;
      } else {
        deliverables = `Project ${semNum}: Advanced Implementation
- Build multi-component ${skill} system demonstrating intermediate concepts
- Integration with external APIs and data sources
- Performance benchmarking and optimization report`;
      }

      return `### Semester ${semNum} - Progress: ${progressPercentage}%

**Duration:** 1 semester | **Weekly Time:** ${formData.weeklyHours} hours
**Difficulty Level:** ${level.charAt(0).toUpperCase() + level.slice(1)}

**Key Topics Covered:**
${semesterTopics.map((topic, idx) => `${idx + 1}. ${topic}`).join('\n')}

**Hands-On Project:**
${deliverables}

**Learning Activities:**
- Interactive coding labs and exercises
- Code reviews and peer feedback sessions
- Industry case study analysis
- Collaborative team projects
- Mentor-guided problem solving

**Assessment & Evaluation:**
- Practical coding assignments: 40%
- Project implementation and quality: 40%
- Participation and collaboration: 20%`;
    }).join('\n\n---\n\n');

    const curriculum = `# ${skill} - ${formData.educationLevel} Level Curriculum
## Professional ${formData.numSemesters}-Semester Learning Program

### Program Overview

This is a **comprehensive, industry-focused curriculum** designed to take you from **${formData.educationLevel} level** to **professional mastery** in **${skill}**.

**Total Duration:** ${formData.numSemesters} semester(s) | **Weekly Commitment:** ${formData.weeklyHours} hours  
**Target Industry:** ${formData.industryFocus} | **Career Path:** Professional Development in ${skill}

Each semester builds systematically on previous knowledge with real-world projects and professional mentorship.

---

### Industry Context & Relevance

**Focus Area:** ${formData.industryFocus}

${industryInfo.context}

**Key Industry Challenges You'll Address:**
${industryInfo.challenges.map(c => `- ${c}`).join('\n')}

**Essential Industry Tools:**
${industryInfo.tools.map(t => `- ${t}`).join('\n')}

---

### Program Structure

| Aspect | Details |
|--------|---------|
| **Duration** | ${formData.numSemesters} semester(s) |
| **Weekly Hours** | ${formData.weeklyHours} hours |
| **Target Level** | ${formData.educationLevel} |
| **Industry Focus** | ${formData.industryFocus} |
| **Format** | Hands-on projects with mentorship |
| **Expected Outcome** | Industry-ready professional ready for ${formData.industryFocus} roles |

---

## Semester Breakdown

${semeesterContent}

---

### Learning Outcomes

Upon completion, you will be able to:

✓ **Master ${skill}** - Deep technical expertise across all key areas  
✓ **Solve Real Problems** - Design and implement solutions for ${formData.industryFocus} industry  
✓ **Follow Best Practices** - Apply industry standards, design patterns, and security protocols  
✓ **Collaborate Professionally** - Work effectively in teams using agile methodologies  
✓ **Build Portfolio** - Showcase 3-5 professional projects demonstrating your expertise  
✓ **Lead Innovation** - Contribute to technology advancement in your field

---

### Certification & Career Support

**Upon Completion:**
- Professional Certificate in ${skill}
- Portfolio of real-world projects
- Industry referral network access
- Job placement assistance
- Continuing education pathways

**Career Opportunities in ${formData.industryFocus}:**
- Senior ${skill} Developer/Engineer
- Technical Lead positions
- Solution Architect roles
- Consulting opportunities
- Specialized industry positions

---

### Support & Resources

**Mentorship & Guidance:**
- 1-on-1 industry mentor meetings
- Expert Q&A sessions
- Career coaching and guidance

**Community & Networking:**
- Peer learning communities
- Industry networking events
- Alumni professional network
- Collaboration forums

**Learning Resources:**
- Premium course materials
- Code repositories and examples
- Industry best practice guides
- Tool documentation and guides
- Case studies and research papers

---

### Success Metrics

Your progress will be measured by:
- Quality of completed projects
- Understanding of core concepts
- Code quality and best practices
- Peer and mentor feedback
- Industry readiness assessment

Start your journey to becoming a professional in **${skill}** today!`;

    return curriculum;
  };

  const handleGenerate = async (formData: FormData) => {
    setIsGenerating(true);
    setError(null);
    setIsSaved(false);

    try {
      // Call Hugging Face API through backend
      const response = await apiService.generateCurriculum({
        skill: formData.skill,
        education_level: formData.educationLevel,
        num_semesters: formData.numSemesters,
        weekly_hours: formData.weeklyHours,
        industry_focus: formData.industryFocus,
      });

      if (!response.success) {
        throw new Error(response.curriculum || 'Failed to generate curriculum');
      }

      const curriculum = response.curriculum;

      const generatedData = {
        curriculum: curriculum,
        metadata: formData,
      };

      // Add to recent activity (unsaved)
      const activityItem = {
        skill: formData.skill,
        education_level: formData.educationLevel,
        num_semesters: formData.numSemesters,
        weekly_hours: formData.weeklyHours,
        industry_focus: formData.industryFocus,
        generated_curriculum: {
          success: true,
          curriculum: curriculum,
          metadata: formData,
        },
        is_saved: false,
      };

      // Save unsaved curriculum to backend
      const apiResponse = await apiService.createCurriculum(activityItem);
      setRecentActivity(prev => [apiResponse as Curriculum, ...prev]);
      setGeneratedCurriculumId(String(apiResponse.id || null));

      setGeneratedCurriculum(generatedData);
      setCurrentView('display');
    } catch (err) {
      console.error('Error generating curriculum:', err);
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to generate curriculum. Please try again.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveCurriculum = async () => {
    if (!generatedCurriculum || !generatedCurriculumId) return;

    try {
      setError(null); // Clear any previous errors
      console.log('Saving curriculum ID:', generatedCurriculumId);
      
      // Save to backend via API
      const result = await apiService.saveCurriculum(String(generatedCurriculumId));
      console.log('Save result:', result);
      
      setIsSaved(true);
      
      // Reload both history and recent activity
      await loadCurriculumHistory();
      await loadRecentActivity();
    } catch (err) {
      console.error('Error saving curriculum:', err);
      setError(err instanceof Error ? err.message : 'Failed to save curriculum');
    }
  };

  const handleSelectHistoryItem = (curriculum: Curriculum) => {
    setGeneratedCurriculum({
      curriculum: curriculum.generated_curriculum.curriculum,
      metadata: {
        skill: curriculum.skill,
        educationLevel: curriculum.education_level,
        numSemesters: curriculum.num_semesters,
        weeklyHours: curriculum.weekly_hours,
        industryFocus: curriculum.industry_focus,
      },
    });
    setIsSaved(true);
    setCurrentView('display');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Sparkles className="w-10 h-10 text-blue-600" />
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  GenAI Curriculum Generator
                </h1>
                <p className="text-sm text-gray-600 mt-1">
                  Powered by Hugging Face AI Models
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-4 py-4">
            <button
              onClick={() => setCurrentView('form')}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                currentView === 'form'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Generate New
            </button>
            {generatedCurriculum && (
              <button
                onClick={() => setCurrentView('display')}
                className={`px-4 py-2 rounded-lg font-medium transition ${
                  currentView === 'display'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Current Curriculum
              </button>
            )}
            <button
              onClick={() => {
                setCurrentView('history');
                loadCurriculumHistory();
              }}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                currentView === 'history'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              History
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
            <div>
              <p className="text-red-800 font-medium">Error</p>
              <p className="text-red-700 text-sm mt-1">{error}</p>
            </div>
          </div>
        )}

        <div className="flex justify-center">
          {currentView === 'form' && (
            <CurriculumForm onGenerate={handleGenerate} isGenerating={isGenerating} />
          )}
          {currentView === 'display' && generatedCurriculum && (
            <CurriculumDisplay
              curriculum={generatedCurriculum.curriculum}
              metadata={{
                skill: generatedCurriculum.metadata.skill,
                educationLevel: generatedCurriculum.metadata.educationLevel,
                numSemesters: generatedCurriculum.metadata.numSemesters,
                weeklyHours: generatedCurriculum.metadata.weeklyHours,
                industryFocus: generatedCurriculum.metadata.industryFocus,
              }}
              onSave={handleSaveCurriculum}
              isSaved={isSaved}
            />
          )}
          {currentView === 'history' && (
            <CurriculumHistory
              curricula={savedCurricula}
              recentActivity={recentActivity}
              onSelect={handleSelectHistoryItem}
              isLoading={isLoadingHistory}
            />
          )}
        </div>
      </main>

      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-sm text-gray-600">
            Built with Hugging Face AI, Express & React
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
