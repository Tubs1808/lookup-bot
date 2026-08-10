const { 
    SlashCommandBuilder, 
    ApplicationIntegrationType, 
    InteractionContextType,
    EmbedBuilder 
} = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('user-info')
        .setDescription('lookup user info')
        .addUserOption(opt => 
            opt.setName('target')
                .setDescription('The user to lookup')
                .setRequired(false))
        .addStringOption(opt => 
            opt.setName('user_id')
                .setDescription('use user id to look them up (doesnt require to be in discord)')
                .setRequired(false))
        .setIntegrationTypes([ApplicationIntegrationType.UserInstall])
        .setContexts([
            InteractionContextType.Guild,
            InteractionContextType.BotDM,
            InteractionContextType.PrivateChannel
        ]),
    async execute(interaction) {
        const targetOption = interaction.options.getUser('target');
        const idOption = interaction.options.getString('user_id');

        let targetUser = targetOption;

        await interaction.reply({ content: 'getting user info 1s', ephemeral: true });

        if (!targetUser && idOption) {
            const cleanId = idOption.trim();
            try {
                targetUser = await interaction.client.users.fetch(cleanId);
            } catch (error) {
                return await interaction.editReply({ content: 'cant find that user id bro' });
            }
        }

        if (!targetUser) {
            targetUser = interaction.user;
        }

        try {
            const fetchedUser = await targetUser.fetch(true);

            const userEmbed = new EmbedBuilder()
                .setTitle(`User Lookup — ${fetchedUser.tag}`)
                .setColor(fetchedUser.hexAccentColor || 0x301934)
                .setThumbnail(fetchedUser.displayAvatarURL({ dynamic: true, size: 512 }))
                .addFields(
                    { name: 'User ID', value: `\`${fetchedUser.id}\``, inline: true },
                    { name: 'Username', value: `@${fetchedUser.username}`, inline: true },
                    { name: 'Bot Account', value: fetchedUser.bot ? 'Yes' : 'No', inline: true },
                    { name: 'Account Created', value: `<t:${Math.floor(fetchedUser.createdTimestamp / 1000)}:F>\n(<t:${Math.floor(fetchedUser.createdTimestamp / 1000)}:R>)`, inline: false }
                )
                .setFooter({ text: 'End Services' })
                .setTimestamp();

            if (fetchedUser.globalName) {
                userEmbed.addFields({ name: 'Display Name', value: fetchedUser.globalName, inline: true });
            }

            if (fetchedUser.banner) {
                userEmbed.setImage(fetchedUser.bannerURL({ dynamic: true, size: 1024 }));
            }

            await interaction.followUp({ embeds: [userEmbed], ephemeral: false });
            await interaction.editReply({ content: 'Lookup complete here is the info' });
        } catch (error) {
            await interaction.editReply({ content: 'it bugged' });
        }
    }
};
