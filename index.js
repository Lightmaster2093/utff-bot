const { Client, GatewayIntentBits, EmbedBuilder } = require('discord.js');
const fs = require('fs');

const TOKEN = process.env.TOKEN;

const LOG_CHANNEL = "1480539868940734575";

const STAFF_ROLES = [
"Trial Mod",
"Moderator",
"Administrator",
"Co-Founder",
"Founder"
];

const client = new Client({
intents: [
GatewayIntentBits.Guilds,
GatewayIntentBits.GuildMembers
]
});

let warnings = {};

if (fs.existsSync("warnings.json")) {
warnings = JSON.parse(fs.readFileSync("warnings.json"));
}

function saveData(){
fs.writeFileSync("warnings.json", JSON.stringify(warnings,null,2));
}

function isStaff(member){
return member.roles.cache.some(role => STAFF_ROLES.includes(role.name));
}

client.once("ready", () => {
console.log(`Bot Online: ${client.user.tag}`);
});

client.on("interactionCreate", async interaction => {

if(!interaction.isChatInputCommand()) return;

if(!isStaff(interaction.member)){
return interaction.reply({content:"❌ You are not allowed to use this command.",ephemeral:true});
}

if(interaction.commandName === "warn"){

const user = interaction.options.getUser("user");
const type = interaction.options.getString("type");
const reason = interaction.options.getString("reason");

if(!warnings[user.id]){
warnings[user.id] = {
minor:0,
moderate:0,
major:0
};
}

warnings[user.id][type]++;

if(warnings[user.id].minor >=2){
warnings[user.id].minor -=2;
warnings[user.id].moderate +=1;
}

if(warnings[user.id].moderate >=2){
warnings[user.id].moderate -=2;
warnings[user.id].major +=1;
}

saveData();

const data = warnings[user.id];

const embed = new EmbedBuilder()
.setTitle("⚠️ UTFF WARNING")
.setColor("Red")
.addFields(
{name:"User",value:`<@${user.id}>`},
{name:"Moderator",value:`<@${interaction.user.id}>`},
{name:"Offense Type",value:type},
{name:"Reason",value:reason},
{name:"Minor",value:data.minor.toString(),inline:true},
{name:"Moderate",value:data.moderate.toString(),inline:true},
{name:"Major",value:data.major.toString(),inline:true}
);

const logChannel = interaction.guild.channels.cache.get(LOG_CHANNEL);

if(logChannel) logChannel.send({embeds:[embed]});

interaction.reply({content:"Warning added.",ephemeral:true});

if(data.major >=1){

const punishEmbed = new EmbedBuilder()
.setTitle("⚠️ PUNISHMENT REQUIRED")
.setColor("DarkRed")
.setDescription(`

User: <@${user.id}>

Minor: ${data.minor}
Moderate: ${data.moderate}
Major: ${data.major}

${user.username} has not gotten the punishment which they deserve.
`);

if(logChannel) logChannel.send({embeds:[punishEmbed]});

}

}

if(interaction.commandName === "warnings"){

const user = interaction.options.getUser("user");

if(!warnings[user.id]){
return interaction.reply("No warnings.");
}

const data = warnings[user.id];

const embed = new EmbedBuilder()
.setTitle("📋 Warning Record")
.setColor("Blue")
.addFields(
{name:"User",value:`<@${user.id}>`},
{name:"Minor",value:data.minor.toString(),inline:true},
{name:"Moderate",value:data.moderate.toString(),inline:true},
{name:"Major",value:data.major.toString(),inline:true}
);

interaction.reply({embeds:[embed]});

}

});

client.login();