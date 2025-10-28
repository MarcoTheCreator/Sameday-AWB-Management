import { Card, CardContent, CardHeader } from "@mui/material";
import { useGetIdentity, useGetList } from "react-admin";
import { Bar } from "react-chartjs-2";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend
} from 'chart.js';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend
);

export const Dashboard = () => {
    const { data: identity } = useGetIdentity();
    const currentDate = new Date();

    // Prepare data for the chart
    const getDailyAwbCounts = () => {
        const labels = Array.from({ length: 31 }, (_, i) => `${i + 1}`);
        const currentYear = new Date().getFullYear();
        const currentMonth = new Date().getMonth();
        const counts: number[] = [];

        labels.forEach((dayLabel) => {
            const date = new Date(currentYear, currentMonth, parseInt(dayLabel));
            const awbsForDay = useGetList('client-awb-list', {
                pagination: {page: 1, perPage: 1000},
                filter: {
                    createdOn: date
                }
            });

            counts.push(awbsForDay.data?.length || 0)
        });

        return { labels, counts };
    };

    const { labels, counts } = getDailyAwbCounts();

    const chartData = {
        labels,
        datasets: [
            {
                label: 'Număr AWB-uri',
                data: counts,
                backgroundColor: 'rgba(54, 162, 235, 0.5)',
                borderColor: 'rgb(54, 162, 235)',
                borderWidth: 1,
            },
        ],
    };

    const options = {
        responsive: true,
        plugins: {
            legend: {
                position: 'top' as const,
            },
            title: {
                display: true,
                text: `Număr AWB-uri generate zilnic în ${currentDate.toLocaleDateString('ro-ro', {month: 'long', year: 'numeric'})}`,
            },
        },
        scales: {
            y: {
                beginAtZero: true,
                ticks: {
                    stepSize: 1
                },
                title: { display: true, text: 'Număr AWB-uri' }
            },
            x: {
                title: { display: true, text: 'Zilele lunii' }
            }
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <Card sx={{textAlign: "center"}}>
                <CardHeader title="Panou de Control" />
                <CardContent>
                    Bine ai venit, {identity?.fullName}
                </CardContent>
            </Card>
            <Card sx={{textAlign: "center"}}>
                <CardHeader title="Statistici AWB" />
                <CardContent style={{ height: '400px' , display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
                    <Bar options={options} data={chartData} />
                </CardContent>
            </Card>
        </div>
    );
};