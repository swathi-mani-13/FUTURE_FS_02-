import Lead from '../models/Lead.js';
import FollowUp from '../models/FollowUp.js';

export async function getDashboardStats(_req, res, next) {
  try {
    const [totalLeads, newLeads, contactedLeads, convertedLeads, sourceBreakdown, upcomingFollowUps] =
      await Promise.all([
        Lead.countDocuments(),
        Lead.countDocuments({ status: 'NEW' }),
        Lead.countDocuments({ status: 'CONTACTED' }),
        Lead.countDocuments({ status: 'CONVERTED' }),
        Lead.aggregate([
          { $group: { _id: '$source', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
        ]),
        FollowUp.find({ status: 'PENDING' })
          .populate('lead', 'fullName email status')
          .sort({ followUpDate: 1 })
          .limit(6)
          .lean(),
      ]);

    const conversionRate =
      totalLeads > 0 ? Number(((convertedLeads / totalLeads) * 100).toFixed(1)) : 0;

    const now = new Date();
    const overdueFollowUpsCount = await FollowUp.countDocuments({
      status: 'PENDING',
      followUpDate: { $lt: now },
    });

    res.status(200).json({
      stats: {
        totalLeads,
        newLeads,
        contactedLeads,
        convertedLeads,
        conversionRate,
        overdueFollowUpsCount,
      },
      sourceBreakdown: sourceBreakdown.map((item) => ({
        source: item._id,
        count: item.count,
      })),
      upcomingFollowUps,
    });
  } catch (error) {
    next(error);
  }
}

export async function getRecentLeads(_req, res, next) {
  try {
    const leads = await Lead.find()
      .sort({ createdAt: -1 })
      .limit(6)
      .lean();

    res.status(200).json({ leads });
  } catch (error) {
    next(error);
  }
}
