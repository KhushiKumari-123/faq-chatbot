import mysql from 'mysql2/promise';

const SAMPLE_FAQS = [
  {
    question: "What is Artificial Intelligence?",
    answer: "Artificial Intelligence is the simulation of human intelligence processes by machines and computer systems. It involves the development of algorithms and models that enable computers to learn from data, recognize patterns, and make decisions with minimal human intervention.",
    category: "AI Basics",
    keywords: "AI, artificial intelligence, machine learning, automation"
  },
  {
    question: "What is Machine Learning?",
    answer: "Machine Learning is a branch of Artificial Intelligence that enables systems to learn from data without being explicitly programmed. ML algorithms identify patterns in data and improve their performance through experience, making predictions and decisions based on learned patterns.",
    category: "Machine Learning",
    keywords: "machine learning, ML, algorithms, data, learning"
  },
  {
    question: "What is Deep Learning?",
    answer: "Deep Learning is a subset of Machine Learning that uses neural networks with multiple layers (deep neural networks) to learn representations of data. It's particularly effective for processing unstructured data like images, audio, and text.",
    category: "Machine Learning",
    keywords: "deep learning, neural networks, layers, representation"
  },
  {
    question: "What is Natural Language Processing?",
    answer: "Natural Language Processing (NLP) is a branch of AI that focuses on enabling computers to understand, interpret, and generate human language in a meaningful and useful way. NLP is used in chatbots, translation services, sentiment analysis, and more.",
    category: "AI Applications",
    keywords: "NLP, natural language, text processing, language understanding"
  },
  {
    question: "What is Computer Vision?",
    answer: "Computer Vision is a field of AI that enables computers to interpret and understand visual information from the world. It involves processing images and videos to extract meaningful information, recognize objects, detect faces, and perform various visual analysis tasks.",
    category: "AI Applications",
    keywords: "computer vision, image recognition, object detection, visual analysis"
  },
  {
    question: "What is a Neural Network?",
    answer: "A Neural Network is a computational model inspired by biological neural networks. It consists of interconnected nodes (neurons) organized in layers that process information. Neural networks are the foundation of deep learning and can learn complex patterns from data.",
    category: "Machine Learning",
    keywords: "neural network, neurons, layers, deep learning, architecture"
  },
  {
    question: "What is Supervised Learning?",
    answer: "Supervised Learning is a type of machine learning where the algorithm learns from labeled training data. The training data includes both input features and their corresponding correct outputs (labels). The algorithm learns to map inputs to outputs and can then predict outputs for new, unseen inputs.",
    category: "Machine Learning",
    keywords: "supervised learning, labeled data, training, classification, regression"
  },
  {
    question: "What is Unsupervised Learning?",
    answer: "Unsupervised Learning is a type of machine learning where the algorithm learns from unlabeled data. The algorithm discovers hidden patterns, structures, or relationships in the data without being told what to look for. Common techniques include clustering and dimensionality reduction.",
    category: "Machine Learning",
    keywords: "unsupervised learning, unlabeled data, clustering, pattern discovery"
  },
  {
    question: "What is Reinforcement Learning?",
    answer: "Reinforcement Learning is a type of machine learning where an agent learns to make decisions by interacting with an environment. The agent receives rewards or penalties for its actions and learns to maximize cumulative rewards over time. It's used in game playing, robotics, and autonomous systems.",
    category: "Machine Learning",
    keywords: "reinforcement learning, agent, environment, rewards, decision making"
  },
  {
    question: "What is Data Science?",
    answer: "Data Science is an interdisciplinary field that combines statistics, mathematics, programming, and domain knowledge to extract meaningful insights from data. Data scientists use various techniques to collect, process, analyze, and visualize data to support decision-making.",
    category: "Data Science",
    keywords: "data science, analytics, statistics, insights, data analysis"
  },
  {
    question: "What is Big Data?",
    answer: "Big Data refers to extremely large and complex datasets that are difficult to process using traditional data processing methods. Big Data is characterized by volume (size), velocity (speed of generation), and variety (types of data). Technologies like Hadoop and Spark are used to process Big Data.",
    category: "Data Science",
    keywords: "big data, large datasets, volume, velocity, variety, Hadoop, Spark"
  },
  {
    question: "What is Cloud Computing?",
    answer: "Cloud Computing is the delivery of computing services (servers, storage, databases, software) over the internet. It allows users to access and use computing resources on-demand without owning or maintaining physical infrastructure. Popular cloud providers include AWS, Azure, and Google Cloud.",
    category: "Technology",
    keywords: "cloud computing, AWS, Azure, Google Cloud, infrastructure, services"
  },
  {
    question: "What is the difference between AI and Machine Learning?",
    answer: "AI (Artificial Intelligence) is the broader field focused on creating intelligent machines that can perform tasks requiring human-like intelligence. Machine Learning is a subset of AI that specifically focuses on enabling machines to learn from data. All ML is AI, but not all AI involves machine learning.",
    category: "AI Basics",
    keywords: "AI, machine learning, difference, subset, intelligent systems"
  },
  {
    question: "What is an Algorithm?",
    answer: "An Algorithm is a step-by-step procedure or set of rules designed to solve a specific problem or perform a computation. In machine learning, algorithms are mathematical models that learn patterns from data. Examples include decision trees, support vector machines, and neural networks.",
    category: "Computer Science",
    keywords: "algorithm, procedure, rules, computation, learning"
  },
  {
    question: "What is a Dataset?",
    answer: "A Dataset is a collection of data used for training, testing, and validating machine learning models. It typically consists of multiple data points or samples, each containing features (input variables) and sometimes labels (target outputs). Quality datasets are crucial for building effective ML models.",
    category: "Machine Learning",
    keywords: "dataset, data collection, training data, features, labels"
  }
];

async function seedDatabase() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'faq_chatbot',
  });

  try {
    console.log('Starting FAQ database seed...');

    for (const faq of SAMPLE_FAQS) {
      const query = 'INSERT INTO faqs (question, answer, category, keywords) VALUES (?, ?, ?, ?)';
      await connection.execute(query, [
        faq.question,
        faq.answer,
        faq.category,
        faq.keywords
      ]);
      console.log(`✓ Added: ${faq.question}`);
    }

    console.log(`\n✓ Successfully seeded ${SAMPLE_FAQS.length} FAQs!`);
  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    await connection.end();
  }
}

seedDatabase();
