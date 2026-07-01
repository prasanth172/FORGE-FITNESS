const cron = require('node-cron');
const Member = require('../models/Member');
const Notification = require('../models/Notification');

const reminderDays = [10, 7, 5, 3, 1, 0];

const runExpiryCheck = async () => {
  try {
    const members = await Member.find({ role: 'member', membershipExpiryDate: { $exists: true } });
    const now = new Date();
    let remindersSent = 0;

    for (const member of members) {
      member.refreshStatus();
      await member.save();

      if (!member.membershipExpiryDate) continue;
      const daysLeft = Math.ceil((member.membershipExpiryDate - now) / (1000 * 60 * 60 * 24));

      if (reminderDays.includes(daysLeft)) {
        const message = daysLeft === 0
          ? `Hello ${member.name}, your membership expires today. Renew now to continue your fitness journey!`
          : `Hello ${member.name}, your membership expires in ${daysLeft} day${daysLeft === 1 ? '' : 's'}. Renew now to continue your fitness journey!`;

        // Avoid duplicate reminder for the same day
        const alreadySent = await Notification.findOne({
          member: member._id,
          type: 'expiry',
          message
        });

        if (!alreadySent) {
          await Notification.create({ member: member._id, message, type: 'expiry' });
          remindersSent++;
          // NOTE: To actually send Email/SMS/WhatsApp, plug in providers here
          // (see HOSTING_GUIDE.md "Adding Real Notifications" section)
        }
      }
    }

    if (remindersSent > 0) {
      console.log(`[Cron] Sent ${remindersSent} expiry reminder(s) at ${new Date().toISOString()}`);
    }
  } catch (error) {
    console.error('[Cron] Expiry check failed:', error.message);
  }
};

// Runs once every day at 9:00 AM server time
const startExpiryReminderJob = () => {
  cron.schedule('0 9 * * *', runExpiryCheck);
  console.log('Expiry reminder cron job scheduled (daily at 9 AM).');
};

module.exports = { startExpiryReminderJob, runExpiryCheck };
