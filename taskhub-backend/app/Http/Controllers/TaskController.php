<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Task;
use Carbon\Carbon;


class TaskController extends Controller
{
    private function vito_cekButuhPerhatian(string $vito_judul, string $vito_deskripsi = ''): bool
    {
        $vito_text = strtolower($vito_judul . ' ' . $vito_deskripsi);
        return str_contains($vito_text, 'urgent') || str_contains($vito_text, 'klien');
    }

    private function vito_formatTask(Task $vito_task): array
    {
        $vito_data = [
            'id'                => $vito_task->id,
            'judul'             => $vito_task->judul,
            'deskripsi'         => $vito_task->deskripsi,
            'tanggal_deadline'  => $vito_task->tanggal_deadline->format('d/m/Y'), // format Indonesia
            'prioritas'         => $vito_task->prioritas,
            'selesai'           => $vito_task->selesai,
            'created_at'        => $vito_task->created_at->setTimezone('Asia/Jakarta')->format('d/m/Y H:i'),
        ];

        if ($this->vito_cekButuhPerhatian($vito_task->judul, $vito_task->deskripsi ?? '')) {
            $vito_data['butuh_perhatian'] = true;
        }

        return $vito_data;
    }

    public function store(Request $vito_request)
    {
        $vito_request->validate([
            'judul'             => 'required|string|max:255',
            'deskripsi'         => 'nullable|string',
            'tanggal_deadline'  => 'required|date_format:d/m/Y|after_or_equal:today',
            'prioritas'         => 'required|in:rendah,sedang,tinggi',
        ]);

        $vito_final_judul = 'vito - ' . $vito_request->judul;

        $vito_deadline = Carbon::createFromFormat('d/m/Y', $vito_request->tanggal_deadline)->format('Y-m-d');

        $vito_task_baru = Task::create([
            'user_id'           => $vito_request->user()->id,
            'judul'             => $vito_final_judul,
            'deskripsi'         => $vito_request->deskripsi,
            'tanggal_deadline'  => $vito_deadline,
            'prioritas'         => $vito_request->prioritas,
        ]);

        return response()->json([
            'message' => 'Task berhasil ditambahkan',
            'task'    => $this->vito_formatTask($vito_task_baru),
        ], 201);
    }

    public function index(Request $vito_request)
    {
        $vito_query = Task::where('user_id', $vito_request->user()->id);

        if ($vito_request->has('prioritas')) {
            $vito_query->where('prioritas', $vito_request->prioritas);
        }

        if ($vito_request->has('selesai')) {
            $vito_query->where('selesai', $vito_request->selesai === 'true' ? true : false);
        }

        if ($vito_request->sort === 'deadline') {
            $vito_query->orderBy('tanggal_deadline', 'asc');
        } else {
            $vito_query->orderBy('created_at', 'desc');
        }

        $vito_semua_task = $vito_query->get()->map(fn($vito_t) => $this->vito_formatTask($vito_t));

        return response()->json([
            'data' => $vito_semua_task,
        ]);
    }

    public function selesaikan(Request $vito_request, $vito_id)
    {
        $vito_task_target = Task::where('id', $vito_id)
                    ->where('user_id', $vito_request->user()->id)
                    ->first();

        if (! $vito_task_target) {
            return response()->json(['message' => 'Task tidak ditemukan'], 404);
        }

        $vito_task_target->update(['selesai' => true]);

        return response()->json([
            'message' => 'Task berhasil diselesaikan',
            'task'    => $this->vito_formatTask($vito_task_target->fresh()),
        ]);
    }

    public function reminder(Request $vito_request)
    {
        $vito_jakarta_now = Carbon::now('Asia/Jakarta');
        $vito_besok = $vito_jakarta_now->copy()->addDay()->toDateString();
        $vito_hari_ini = $vito_jakarta_now->toDateString();

        $vito_tasks_reminder = Task::where('user_id', $vito_request->user()->id)
                    ->where(function($q) use ($vito_besok, $vito_hari_ini) {
                        $q->whereDate('tanggal_deadline', $vito_besok) // Deadline besok
                          ->orWhereDate('tanggal_deadline', '<', $vito_hari_ini); // Sudah lewat
                    })
                    ->where('selesai', false)
                    ->get()
                    ->map(fn($vito_t) => $this->vito_formatTask($vito_t));

        return response()->json([
            'data' => $vito_tasks_reminder,
        ]);
    }
}
