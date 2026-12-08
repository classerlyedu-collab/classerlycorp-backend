const Subject = require('../models/subject');
const Topic = require('../models/topic');
const Lesson = require('../models/LessonsModel');
const Quiz = require('../models/quizes');
const Question = require('../models/questions');

// Super-admin catalog content has its own author, independent of HR ownership.
exports.create = async (kind, req, res) => {
  try {
    const body = req.body;
    const author = { createdByAdmin: req.user._id, createdBy: null };
    let record;
    if (kind === 'subject') {
      const name = String(body.name || '').trim().toLowerCase();
      if (!name) return res.status(400).json({ success: false, message: 'Subject name is required' });
      if (await Subject.exists({ name, createdBy: null })) return res.status(409).json({ success: false, message: 'This corporate subject already exists' });
      record = await Subject.create({ name, image: body.image, ...author });
    } else if (kind === 'topic') {
      if (!body.name || !await Subject.exists({ _id: body.subject })) return res.status(400).json({ success: false, message: 'A name and a corporate subject are required' });
      record = await Topic.create({ name: body.name.trim().toLowerCase(), subject: body.subject, difficulty: body.difficulty || 'Beginner', type: body.type || 'Standard', ...author });
      await Subject.findByIdAndUpdate(body.subject, { $addToSet: { topics: record._id } });
    } else if (kind === 'lesson') {
      if (!body.name || !await Topic.exists({ _id: body.topic })) return res.status(400).json({ success: false, message: 'A name and a corporate topic are required' });
      const words = String(body.content || '').trim().split(/\s+/).filter(Boolean).length;
      record = await Lesson.create({ name: body.name.trim().toLowerCase(), topic: body.topic, content: body.content, image: body.image, lang: body.lang || 'Eng', words, pages: Math.max(1, Math.ceil(words / 300)), ...author });
      await Topic.findByIdAndUpdate(body.topic, { $addToSet: { lessons: record._id } });
    } else {
      const topic = await Topic.findOne({ _id: body.topic, subject: body.subject });
      const lesson = await Lesson.findOne({ _id: body.lesson, topic: body.topic });
      if (!topic || !lesson || !await Subject.exists({ _id: body.subject })) return res.status(400).json({ success: false, message: 'Select a linked corporate subject, topic and lesson' });
      if (!Array.isArray(body.questions) || !body.questions.length) return res.status(400).json({ success: false, message: 'At least one question is required' });
      record = new Quiz({ topic: body.topic, subject: body.subject, lesson: body.lesson, startsAt: body.startsAt, endsAt: body.endsAt, score: body.score, image: body.image, type: body.type || 'universal', ...author });
      const questions = body.questions.map(q => new Question({ quiz: record._id, question: q.question, options: q.options, answer: q.answer, score: q.score }));
      await record.validate();
      await Promise.all(questions.map(q => q.validate()));
      record.questions = questions.map(q => q._id);
      await record.save();
      try { await Question.insertMany(questions); }
      catch (error) { await Question.deleteMany({ quiz: record._id }); await Quiz.deleteOne({ _id: record._id }); throw error; }
      await Topic.findByIdAndUpdate(body.topic, { $addToSet: { quizes: record._id } });
    }
    return res.status(201).json({ success: true, data: [record], message: `${kind} created in the corporate catalog` });
  } catch (error) {
    return res.status(error.code === 11000 ? 409 : 400).json({ success: false, message: error.code === 11000 ? 'This content already exists' : error.message });
  }
};
