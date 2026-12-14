<?php declare(strict_types=1);

namespace App\Library\Api\View;

use App\Library\Framework\Routing\ViewAbstract;
use App\Library\Framework\Utils;

class JsonView extends ViewAbstract {
    public function __construct(
        private array $jsonData,
    ) {
        $this->setHeader('Content-Type', 'application/json');
    }

    private function getApiData (): array {
        return [
            'is_successful' => $this->httpResponseCode < 400,
            'time'          => date('c'),
        ];
    }

    public function render(): void {
        echo Utils::encode(array_merge($this->getApiData(), $this->jsonData));
    }
}
