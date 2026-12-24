<?php

namespace Tests\Feature;

use Tests\TestCase;

class StorageSecurityTest extends TestCase
{
    public function test_files_outside_the_public_disk_cannot_be_read(): void
    {
        foreach (['%2e%2e/%2e%2e/%2e%2e/.env', '%2e%2e/%2e%2e/%2e%2e/composer.json', '..%2f..%2f..%2fcomposer.json'] as $path) {
            $this->get('/storage/'.$path)->assertNotFound();
        }
    }
}
