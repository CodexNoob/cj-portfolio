export const automationProjects = [
  {
    id: 'va-ai-task-assistant',
    slug: 'va-ai-task-assistant',
    title: 'Virtual AI Task Assistant',
    subtitle: 'AI-Powered Virtual Assistant | Telegram + Google Gemini + n8n',
    category: 'AI Automation / Workflow Automation',
    shortDescription: 'An AI-powered virtual assistant that transforms everyday Telegram messages into organized, prioritized tasks using Google Gemini and n8n. It also features automated reminders, daily briefings, weekly reports, command handling, and error notifications.',
    fullDescription: 'An AI-powered virtual assistant built with n8n, Google Gemini, and the Telegram Bot API. The system helps users manage everyday tasks through Telegram by transforming informal messages into structured, prioritized tasks. Beyond task capture, it includes command handling, automated reminders, daily task briefings, weekly reporting, and error notifications.',
    thumbnail: '/assets/images/VA%20AI%20Task%20Assistant%20project%20cover.png',
    workflowImage: '/assets/images/Workflow.png',
    technologies: [
      { name: 'n8n', description: 'Workflow automation, orchestration, triggers, conditional logic, and integrations.' },
      { name: 'Google Gemini', description: 'AI-powered task extraction and natural-language summarization.' },
      { name: 'Telegram Bot API', description: 'Telegram-based user interaction, task confirmations, and notifications.' },
      { name: 'n8n Data Tables', description: 'Persistent task storage and retrieval.' },
      { name: 'Structured Output Parser', description: 'Consistent AI-generated JSON data.' },
      { name: 'Schedule Trigger', description: 'Scheduled automation for recurring processes.' }
    ],
    features: ['Natural-language task capture', 'AI task extraction and prioritization', 'Daily task briefing', 'Command handling', 'Deadline reminders', 'Friday weekly report', 'Workflow error alerts'],
    objectives: ['Reduce administrative effort', 'Keep tasks from getting buried in chat', 'Make priority and due dates visible', 'Bring task capture and notifications into Telegram'],
    problemSolved: 'Managing administrative tasks through chat messages can become overwhelming. Clients and users frequently send informal instructions such as “Call the supplier tomorrow,” “This payment is urgent,” or “Remind me to follow up with the client on Friday.” These messages can get buried in conversations. Manually organizing tasks, determining priority, tracking deadlines, and preparing daily summaries takes time. I wanted to develop an assistant that could simplify these activities through Telegram and AI-powered automation.',
    solution: 'I developed a Telegram-based virtual assistant using n8n and Google Gemini. The system processes incoming messages, extracts relevant information, organizes tasks, and provides automated notifications. It also includes separate automation processes for command handling, reminders, daily summaries, weekly reporting, and error alerts. The result is a centralized virtual-assistant workflow that helps users manage administrative tasks through Telegram.',
    workflowSections: [
      { number: '01', title: 'Capture and Triage', purpose: 'Automatically capture incoming Telegram messages and convert informal requests into structured tasks.', details: ['Telegram Trigger receives incoming messages; a filter allows text messages only.', 'Google Gemini analyzes the message and a Structured Output Parser extracts taskTitle, category, priority, dueDate, summary, and reasoning.', 'Relative dates such as tomorrow and Friday are resolved against the current date. Priority is classified as high, medium, or low; high is reserved for explicitly urgent tasks or deadlines within two days.', 'Tasks are saved in the va_task_inbox n8n Data Table with the original message, chatId, and open status.', 'A Switch routes notifications by priority: high-priority tasks receive urgent notifications; medium- and low-priority tasks receive standard confirmations.'] },
      { number: '02', title: 'Daily Digest', purpose: 'Automatically provide users with a daily summary of outstanding tasks.', details: ['A Schedule Trigger runs every day at 8 AM and retrieves open tasks from the Data Table.', 'Google Gemini generates a friendly briefing of up to 150 words.', 'High-priority tasks and nearest deadlines appear first, with remaining tasks grouped by category.', 'The briefing includes a greeting and encouraging closing message, then is sent through Telegram.'] },
      { number: '03', title: 'Commands', purpose: 'A separate command-handling automation component within the virtual assistant.', details: ['This process is represented as its own section in the workflow architecture.', 'Command-specific behavior is intentionally not detailed here.'] },
      { number: '04', title: 'Reminders', purpose: 'A dedicated automated reminder process designed to support task and deadline reminders.', details: ['The reminder process is organized as a separate workflow section.', 'Specific intervals, schedules, and triggers are not asserted here.'] },
      { number: '05', title: 'Friday Weekly Report', purpose: 'A scheduled reporting component that supports weekly task visibility and reporting.', details: ['The weekly report is organized as its own scheduled workflow section.', 'Report contents and analytics are not asserted here.'] },
      { number: '06', title: 'Error Alerts', purpose: 'A separate automation section for handling workflow errors and sending alerts.', details: ['Error handling and alert notifications have a dedicated workflow section.', 'Unsupported error recovery behavior is not asserted here.'] }
    ],
    technicalHighlights: ['AI-powered natural-language processing', 'Structured JSON output', 'Custom prompt engineering', 'Automatic task classification', 'Priority-based conditional routing', 'Relative-date resolution', 'Persistent data storage', 'Event-driven automation', 'Scheduled workflow execution', 'Telegram API integration', 'Automated reporting', 'Error notification workflows'],
    learningOutcomes: ['Building AI-powered workflow automation', 'Integrating Google Gemini with n8n', 'Connecting Telegram bots with external services', 'Designing structured prompts and JSON outputs', 'Implementing conditional workflow logic', 'Managing persistent data', 'Building scheduled automation', 'Developing notification and reporting workflows', 'Debugging API integrations', 'Designing maintainable automation architectures'],
    limitations: ['Command-specific behavior, reminder timing, and weekly report contents are not described without verified implementation details.'],
    futureImprovements: ['More advanced task management commands', 'Multi-user support with individual task storage', 'Task editing and deletion', 'Improved task completion tracking', 'More detailed reporting and analytics', 'Additional integrations with business applications'],
    telegramUrl: 'https://web.telegram.org/a/#9200184279',
    demoUrl: '',
    status: 'Completed'
  },
  {
    id: 'rag-knowledge-base-chatbot',
    slug: 'rag-knowledge-base-chatbot',
    title: 'RAG Knowledge Base Chatbot',
    subtitle: 'AI-Powered Document Intelligence | Supabase + Google Gemini + n8n',
    category: 'AI Automation / RAG / Knowledge Management',
    shortDescription: 'An AI-powered knowledge base chatbot that lets users upload documents and ask questions in natural language. Built with n8n, Google Gemini, and Supabase, it retrieves relevant information, provides source citations, and supports both web chat and WhatsApp.',
    fullDescription: 'An n8n-built AI assistant that answers questions from uploaded documents, cites source files, and serves both a custom web chat and WhatsApp through one shared knowledge base.',
    thumbnail: '/assets/images/Web%20Chat.png',
    workflowImage: '/assets/images/RAG%20Workflow.png',
    images: {
      cover: '/assets/images/Web%20Chat.png',
      workflow: '/assets/images/RAG%20Workflow.png',
      upload: '/assets/images/RAG%20Upload%20File.png',
      webChat: '/assets/images/Web%20Chat.png',
      whatsapp: '/assets/images/Web%20Chat.png'
    },
    technologies: [
      { name: 'n8n Cloud', description: 'Workflow automation, webhook management, and AI orchestration.' },
      { name: 'Google Gemini', description: 'LLM processing and document embeddings.' },
      { name: 'Supabase', description: 'Database and vector storage.' },
      { name: 'PostgreSQL', description: 'Structured data storage.' },
      { name: 'pgvector', description: 'Semantic vector similarity search.' },
      { name: 'WhatsApp Business Cloud API', description: 'WhatsApp messaging and chatbot integration.' },
      { name: 'n8n AI Agent', description: 'AI-powered retrieval and response generation.' },
      { name: 'LangChain Nodes', description: 'Agent and retrieval workflow components.' },
      { name: 'HTML & CSS', description: 'Custom upload form and web chat interfaces.' },
      { name: 'Webhooks', description: 'Communication between external platforms and n8n.' }
    ],
    features: ['PDF, TXT, and Markdown uploads', 'Document chunking and Gemini embeddings', 'Supabase pgvector semantic retrieval', 'Source-grounded answers and citations', 'Custom web chat', 'WhatsApp Business Cloud API channel', 'Per-phone-number WhatsApp conversation history', 'Webhook-served upload, chat, and compliance pages'],
    objectives: ['Make organizational documents easier to search', 'Ground AI answers in uploaded materials', 'Cite source files for verification', 'Serve a shared knowledge base through web chat and WhatsApp'],
    problemSolved: 'Teams often store important information across scattered documents, including company policies, FAQs, guides, and internal reference materials. Finding specific information can take time, especially when users search multiple files manually. Traditional chatbots may generate answers unsupported by an organization’s documentation. I wanted to build a knowledge base where users can upload documents, ask questions naturally, receive source citations, and get an honest response when relevant information is unavailable.',
    solution: 'I developed a Retrieval-Augmented Generation (RAG) Knowledge Base Chatbot using n8n, Google Gemini, and Supabase. Users upload PDF, TXT, and Markdown documents through a custom form. The workflow extracts text, splits it into 800-character chunks with 100-character overlap, generates Gemini embeddings, and stores vectors in Supabase with source metadata. When a question arrives, an AI Agent uses Supabase vector search to retrieve relevant chunks and Gemini generates a grounded response with the source filename. The same knowledge base powers a custom web chat and WhatsApp Business Cloud API integration.',
    workflowSections: [
      { number: '01', title: 'Document Upload', purpose: 'Accept PDF, TXT, and Markdown files through a custom upload form.', details: ['The custom-styled form submits files to an n8n webhook.', 'The webhook receives the document for text extraction and ingestion.'] },
      { number: '02', title: 'Document Processing', purpose: 'Extract and prepare document content for retrieval.', details: ['Extracts document text and splits it into 800-character chunks with 100 characters of overlap.', 'Google Gemini generates embeddings for each chunk.', 'Stored metadata includes source filename, upload timestamp, document content, and vector embedding.'] },
      { number: '03', title: 'Vector Database Storage', purpose: 'Store document embeddings for semantic similarity search.', details: ['Supabase with PostgreSQL and pgvector stores document chunks and embeddings.', 'Semantic vector search retrieves relevant content beyond exact keyword matches.', 'Stored document chunks form the shared chatbot knowledge source.'] },
      { number: '04', title: 'AI Retrieval and Response', purpose: 'Generate responses grounded in document chunks retrieved for each question.', details: ['Questions arrive through web chat or WhatsApp and are processed by the AI Agent.', 'Supabase vector search retrieves relevant document chunks.', 'Google Gemini generates an answer from retrieved information and includes the source filename.', 'The assistant is instructed to avoid unsupported assumptions and say when relevant information cannot be found.'] },
      { number: '05', title: 'Source Citations', purpose: 'Make answers transparent and easier to verify.', details: ['Answers identify the source file used.', 'Citations help users check the underlying document information.'] },
      { number: '06', title: 'Multi-Channel Delivery', purpose: 'Make the same knowledge base available through two conversation channels.', details: ['Custom Web Chat served through n8n webhooks.', 'WhatsApp Business Cloud API integration.', 'Both channels use the same underlying document knowledge base.'] }
    ],
    technicalHighlights: ['Retrieval-Augmented Generation pipeline', 'Google Gemini vector embeddings', 'Supabase pgvector semantic search', 'Source-grounded responses and citations', '800-character chunks with 100-character overlap', 'Shared knowledge base across web chat and WhatsApp', 'Per-phone-number WhatsApp conversation history', 'Custom webhook-served interfaces', 'Webhook verification and Meta compliance pages'],
    learningOutcomes: ['Designing RAG architectures', 'Processing and chunking documents', 'Generating vector embeddings', 'Working with Supabase and pgvector', 'Building semantic search workflows', 'Connecting AI agents to retrieval tools', 'Prompting for grounded answers and citations', 'Managing conversation memory', 'Integrating multiple communication channels', 'Building webhook-based interfaces', 'Working with WhatsApp Business Cloud API', 'Implementing webhook verification and platform compliance'],
    limitations: ['Execution metrics below are a recorded workflow instance snapshot, not a guaranteed ongoing success rate.'],
    futureImprovements: ['Document management dashboard', 'Document deletion and re-indexing', 'Additional document formats', 'Advanced access control and granular permissions', 'Document version management', 'Retrieval analytics', 'Additional messaging integrations', 'Enhanced citation display'],
    telegramUrl: '',
    demoUrl: '',
    whatsappUrl: 'https://web.whatsapp.com/send?phone=15552105750',
    workflowUrl: 'https://charlesduot1202.app.n8n.cloud/workflow/TMPZ8CFd97ICdVC8',
    workflowNodes: 36,
    executions: 214,
    failures: 16,
    communicationChannels: ['Web Chat', 'WhatsApp'],
    documentFormats: ['PDF', 'TXT', 'Markdown'],
    status: 'Completed - Published Workflow'
  }
];

export const getAutomationProject = (slug) => automationProjects.find((project) => project.slug === slug);
