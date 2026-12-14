<?php declare(strict_types=1);

namespace App\Library\Framework;

final class Utils {
    private const int JSON_FLAGS =
        JSON_UNESCAPED_SLASHES
        | JSON_UNESCAPED_UNICODE
        | JSON_PRESERVE_ZERO_FRACTION
        | JSON_THROW_ON_ERROR;

    public static function getClassSimpleName(string $class): string {
        $parts = explode('\\', $class);
        return end($parts);
    }

    public static function getClassNamespace(string $class): string {
        $parts = explode('\\', $class);
        array_pop($parts);
        return implode('\\', $parts);
    }

    /**
     * 'someWords' -> 'some-words'
     */
    public static function camel2kebab(string $string): string {
        return preg_replace_callback(
            '/[A-Z]/',
            function ($match) {
                return '-' . strtolower($match[0]);
            },
            $string,
        );
    }

    /**
     * 'some-words' -> 'someWords'
     */
    public static function kebab2camel(string $string): string {
        return preg_replace_callback(
            '/-+(.)/',
            function ($match) {
                return strtoupper($match[1]);
            },
            trim($string, '-'),
        );
    }

    public static function encode(mixed $data): string {
        return json_encode($data, self::JSON_FLAGS);
    }
}
