
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            if (!Schema::hasColumn('users', 'college')) {
                $table->string('college')->nullable();
            }

            if (!Schema::hasColumn('users', 'place')) {
                $table->string('place')->nullable();
            }
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            if (Schema::hasColumn('users', 'college')) {
                $table->dropColumn('college');
            }

            if (Schema::hasColumn('users', 'place')) {
                $table->dropColumn('place');
            }
        });
    }
};
