const { 
    SlashCommandBuilder, 
    ApplicationIntegrationType, 
    InteractionContextType,
    EmbedBuilder 
} = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('discord-lookup')
        .setDescription('looks up discord servers without you being in it')
        .addStringOption(opt => 
            opt.setName('invite')
                .setDescription('The server invite link or code')
                .setRequired(true))
        .setIntegrationTypes([ApplicationIntegrationType.UserInstall])
        .setContexts([
            InteractionContextType.Guild,
            InteractionContextType.BotDM,
            InteractionContextType.PrivateChannel
        ]),
    async execute(interaction) {
        let rawInput = interaction.options.getString('invite').trim();
        
        const inviteCode = rawInput
            .replace(/^https?:\/\//i, '')
            .replace(/^discord\.gg\//i, '')
            .replace(/^discord\.com\/invite\//i, '')
            .split('/')[0]
            .split('?')[0];

        await interaction.reply({ content: 'getting server info 1s', ephemeral: true });

        try {
            const invite = await interaction.client.fetchInvite(inviteCode, { withCounts: true, withExpiration: true });
            const guild = invite.guild;

            const lookupEmbed = new EmbedBuilder()
                .setTitle(`Server Lookup — ${guild.name}`)
                .setColor(0x301934)
                .setThumbnail(guild.iconURL({ dynamic: true, size: 512 }))
                .addFields(
                    { name: 'Server ID', value: `\`${guild.id}\``, inline: true },
                    { name: 'Total Members', value: `${invite.memberCount ? invite.memberCount.toLocaleString() : 'N/A'}`, inline: true },
                    { name: 'Online Members', value: `${invite.presenceCount ? invite.presenceCount.toLocaleString() : 'N/A'}`, inline: true },
                    { name: 'Created On', value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:F>`, inline: false },
                    { name: 'Boost Level', value: `Level ${guild.premiumTier}`, inline: true },
                    { name: 'Verification Level', value: `${guild.verificationLevel}`, inline: true }
                )
                .setFooter({ text: 'End Services' })
                .setTimestamp();

            if (guild.description) {
                lookupEmbed.setDescription(guild.description);
            }

            if (guild.banner) {
                lookupEmbed.setImage(guild.bannerURL({ size: 1024 }));
            }

            if (invite.inviter) {
                lookupEmbed.addFields({ 
                    name: 'Invite Creator', 
                    value: `${invite.inviter.tag} (\`${invite.inviter.id}\`)`, 
                    inline: false 
                });
            }

            await interaction.followUp({ embeds: [lookupEmbed], ephemeral: false });
            await interaction.editReply({ content: 'Lookup complete here is the info' });
        } catch (error) {
            await interaction.editReply({ content: 'invalid code' });
        }
    }
};
