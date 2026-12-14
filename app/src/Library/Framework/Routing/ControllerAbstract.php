<?php declare(strict_types=1);

namespace App\Library\Framework\Routing;

use App\Library\Api\Exceptions\ControllerApiException;
use App\Library\Api\Exceptions\RoutingApiException;
use App\Library\Framework\Routing\Generated\FeatureControllerMap;
use App\Library\Framework\Utils;
use App\Library\Super;
use Throwable;

abstract class ControllerAbstract {
    public static function processRequest(): void {
        $request = HttpRequest::createFromGlobals();

        $currentControllerClassName = self::getCurrentControllerClassName($request);
        $actionName                 = $request->action;

        try {
            if (!$currentControllerClassName || !class_exists($currentControllerClassName) || !method_exists($currentControllerClassName, $actionName)) {
                throw new RoutingApiException("This combination of class '{$currentControllerClassName}' and method '{$request->action}' does not exist");
            }

            $actionResult = (new $currentControllerClassName())->$actionName($request);
            if (!$actionResult instanceof ViewAbstract) {
                throw new ControllerApiException("Controller method '{$currentControllerClassName}::{$actionName}()' did not return a ViewAbstract object");
            }
        } catch (Throwable $t) {
            Super::log()->warning(trim(Utils::getClassSimpleName($t::class) . ' ' . $t->getMessage()), $t->getTrace());
            $actionResult = static::getExceptionActionResult($request, $t);
        } finally {
            $actionResult->sendHeadersAndRender();
        }
    }

    abstract protected static function getExceptionActionResult(HttpRequest $request, Throwable $t): ViewAbstract;

    private static function getCurrentControllerClassName(HttpRequest $request): ?string {
        if (!$request->feature || !$request->controller) {
            Super::log()->warning('Empty URI parts');
            return null;
        }

        if (!AvailableFeaturesEnum::isValid($request->feature)) {
            Super::log()->warning("Invalid feature '{$request->feature}'");
            return null;
        }

        if (empty(FeatureControllerMap::getMap()[$request->feature])) {
            Super::log()->warning("Feature '{$request->feature}' not in controller map");
            return null;
        }

        foreach (FeatureControllerMap::getMap()[$request->feature] as $fullControllerClassName) {
            if (Utils::getClassSimpleName($fullControllerClassName) === $request->controller) {
                return $fullControllerClassName;
            }
        }

        return null;
    }
}
