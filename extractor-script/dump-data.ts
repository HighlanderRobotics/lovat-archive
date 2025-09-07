import { PrismaClient } from "@prisma/client"
import { writeFile, mkdir } from "node:fs/promises"
import path from "node:path"
const prisma = new PrismaClient()

const scoutReportCount = await prisma.scoutReport.count()
for (let i = 0; i<scoutReportCount; i++){
    console.log("Doing number " + i)
    const [scoutReport] = await prisma.scoutReport.findMany({
        take: 1,
        skip: i,
        include: {
            events: true,
            teamMatchData: {
                select: {
                    tournament: true
                }
            }
        }
    })

    const directory = path.join(process.cwd(), "..", "scout-reports",  "2024",  scoutReport.teamMatchData.tournament.key);

    await mkdir(directory, { recursive: true })

    await writeFile(path.join(directory, `${scoutReport.uuid}.json`), JSON.stringify({
        ...scoutReport,
        uuid: undefined,
        events: scoutReport.events.map(event => ({
            time: event.time,
            action: event.action,
            position: event.position,
            points: event.points
        }))
    }))
}