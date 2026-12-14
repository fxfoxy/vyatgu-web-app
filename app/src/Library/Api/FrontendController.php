<?php declare(strict_types=1);

namespace App\Library\Api;

use App\Library\Api\Exceptions\ApiException;
use App\Library\Api\Exceptions\NotFoundApiException;
use App\Library\Api\Exceptions\ParametersValidationApiException;
use App\Library\Api\Requests\Board\CreateBoardRequest;
use App\Library\Api\Requests\Board\DeleteBoardRequest;
use App\Library\Api\Requests\Board\EditBoardRequest;
use App\Library\Api\Requests\BoardColumn\BoardColumnsRequest;
use App\Library\Api\Requests\BoardColumn\CreateBoardColumnRequest;
use App\Library\Api\Requests\BoardColumn\DeleteBoardColumnRequest;
use App\Library\Api\Requests\BoardColumn\EditBoardColumnRequest;
use App\Library\Api\Requests\BoardColumn\MoveBoardColumnRequest;
use App\Library\Api\Requests\Card\CardsRequest;
use App\Library\Api\Requests\Card\CreateCardRequest;
use App\Library\Api\Requests\Card\DeleteCardRequest;
use App\Library\Api\Requests\Card\EditCardRequest;
use App\Library\Api\Requests\Card\OrderColumnCardsRequest;
use App\Library\Api\Requests\User\AuthRequest;
use App\Library\Api\Requests\User\RegistrationRequest;
use App\Library\Api\Responses\BoardColumnResponseModel;
use App\Library\Api\Responses\BoardResponseModel;
use App\Library\Api\Responses\CardResponseModel;
use App\Library\Api\Responses\UserResponseModel;
use App\Library\Api\Responses\WeatherForecastResponseModel;
use App\Library\Api\View\JsonView;
use App\Library\Auth\UserAuth;
use App\Library\Database\Board;
use App\Library\Database\WeatherForecast;
use App\Library\Framework\Routing\ControllerAbstract;
use App\Library\Framework\Routing\HttpMethodsEnum;
use App\Library\Framework\Routing\HttpRequest;
use App\Library\Framework\Routing\ViewAbstract;
use Throwable;

final class FrontendController extends ControllerAbstract {
    protected static function getExceptionActionResult(HttpRequest $request, Throwable $t): ViewAbstract {
        $exceptionResult = new JsonView(['error' => 'Server error :(']);
        $exceptionResult->setResponseCode(500);

        if ($t instanceof ApiException) {
            $errors = [
                'error' => !empty($t->exposeMessage) ? $t->getMessage() : 'Unprocessable API request'
            ];

            if ($t instanceof ParametersValidationApiException) {
                $errors['parameter_errors'] = $t->getErrors();
            }

            $httpCode = $t instanceof NotFoundApiException ? 404: 400;

            $exceptionResult = new JsonView($errors);
            $exceptionResult->setResponseCode($httpCode);
        }

        return $exceptionResult;
    }


    /* User */

    public function registerAction(HttpRequest $request): ViewAbstract {
        $registrationRequest = new RegistrationRequest($request, HttpMethodsEnum::POST);
        $registrationRequest->validate();
        $registrationRequest->execute();

        return new JsonView(UserResponseModel::getInfo($registrationRequest->getUser()));
    }

    public function loginAction(HttpRequest $request): ViewAbstract {
        $authRequest = new AuthRequest($request, HttpMethodsEnum::POST);
        $authRequest->validate();
        $authRequest->execute();

        return new JsonView(UserResponseModel::getInfo($authRequest->getUser()));
    }

    public function userAction(HttpRequest $request): ViewAbstract {
        $request->requireHttpMethod(HttpMethodsEnum::GET);
        $user = UserAuth::requireAuthUser();

        return new JsonView(UserResponseModel::getInfo($user));
    }

    public function logoutAction(HttpRequest $request): ViewAbstract {
        $request->requireHttpMethod(HttpMethodsEnum::GET);
        UserAuth::requireAuthUser();
        UserAuth::logout();

        return new JsonView([]);
    }

    /* Board */

    public function boardsAction(HttpRequest $request): ViewAbstract {
        $request->requireHttpMethod(HttpMethodsEnum::GET);
        $user = UserAuth::requireAuthUser();

        $boards = Board::where('owner_user_id', $user->user_id)
            ->orderByDesc('updated_datetime')
            ->get();

        return new JsonView(['boards' => BoardResponseModel::getList($boards)]);
    }

    public function createBoardAction(HttpRequest $request): ViewAbstract {
        $createBoardRequest = new CreateBoardRequest($request, HttpMethodsEnum::POST);
        $createBoardRequest->validate();
        $createBoardRequest->execute();

        return new JsonView(BoardResponseModel::getInfo($createBoardRequest->board));
    }

    public function editBoardAction(HttpRequest $request): ViewAbstract {
        $editBoardRequest = new EditBoardRequest($request, HttpMethodsEnum::POST);
        $editBoardRequest->validate();
        $editBoardRequest->execute();

        return new JsonView(BoardResponseModel::getInfo($editBoardRequest->board));
    }

    public function deleteBoardAction(HttpRequest $request): ViewAbstract { // удалять колонки!
        $deleteBoardRequest = new DeleteBoardRequest($request, HttpMethodsEnum::POST);
        $deleteBoardRequest->validate();
        $deleteBoardRequest->execute();

        return new JsonView([]);
    }

    /* BoardColumn */

    public function boardColumnsAction(HttpRequest $request): ViewAbstract {
        $boardColumnsRequest = new BoardColumnsRequest($request, HttpMethodsEnum::GET);
        $boardColumnsRequest->validate();
        $boardColumnsRequest->execute();

        return new JsonView(['board_columns' => BoardColumnResponseModel::getList($boardColumnsRequest->boardColumns)]);
    }

    public function createBoardColumnAction(HttpRequest $request): ViewAbstract {
        $createBoardColumnRequest = new CreateBoardColumnRequest($request, HttpMethodsEnum::POST);
        $createBoardColumnRequest->validate();
        $createBoardColumnRequest->execute();

        return new JsonView(BoardColumnResponseModel::getInfo($createBoardColumnRequest->boardColumn));
    }

    public function editBoardColumnAction(HttpRequest $request): ViewAbstract {
        $editBoardColumnRequest = new EditBoardColumnRequest($request, HttpMethodsEnum::POST);
        $editBoardColumnRequest->validate();
        $editBoardColumnRequest->execute();

        return new JsonView(BoardColumnResponseModel::getInfo($editBoardColumnRequest->boardColumn));
    }

    public function deleteBoardColumnAction(HttpRequest $request): ViewAbstract {
        $deleteBoardColumnRequest = new DeleteBoardColumnRequest($request, HttpMethodsEnum::POST);
        $deleteBoardColumnRequest->validate();
        $deleteBoardColumnRequest->execute();

        return new JsonView([]);
    }

    public function moveBoardColumnLeftAction(HttpRequest $request):ViewAbstract {
        $moveBoardColumnRequest = new MoveBoardColumnRequest($request, HttpMethodsEnum::POST, MoveBoardColumnRequest::LEFT);
        $moveBoardColumnRequest->validate();
        $moveBoardColumnRequest->execute();

        return new JsonView([]);
    }

    public function moveBoardColumnRightAction(HttpRequest $request):ViewAbstract {
        $moveBoardColumnRequest = new MoveBoardColumnRequest($request, HttpMethodsEnum::POST, MoveBoardColumnRequest::RIGHT);
        $moveBoardColumnRequest->validate();
        $moveBoardColumnRequest->execute();

        return new JsonView([]);
    }

    /* Card */

    public function cardsAction(HttpRequest $request): ViewAbstract {
        $cardsRequest = new CardsRequest($request, HttpMethodsEnum::GET);
        $cardsRequest->validate();
        $cardsRequest->execute();

        return new JsonView(['board_cards' => CardResponseModel::getList($cardsRequest->cards)]);
    }

    public function createCardAction(HttpRequest $request): ViewAbstract {
        $createCardRequest = new CreateCardRequest($request, HttpMethodsEnum::POST);
        $createCardRequest->validate();
        $createCardRequest->execute();

        return new JsonView(CardResponseModel::getInfo($createCardRequest->card));
    }

    public function editCardAction(HttpRequest $request): ViewAbstract {
        $editCardRequest = new EditCardRequest($request, HttpMethodsEnum::POST);
        $editCardRequest->validate();
        $editCardRequest->execute();

        return new JsonView(CardResponseModel::getInfo($editCardRequest->card));
    }

    public function deleteCardAction(HttpRequest $request): ViewAbstract {
        $deleteCardRequest = new DeleteCardRequest($request, HttpMethodsEnum::POST);
        $deleteCardRequest->validate();
        $deleteCardRequest->execute();

        return new JsonView([]);
    }

    public function orderColumnCardsAction(HttpRequest $request): ViewAbstract {
        $orderColumnCardsRequest = new OrderColumnCardsRequest($request, HttpMethodsEnum::POST);
        $orderColumnCardsRequest->validate();
        $orderColumnCardsRequest->execute();

        return new JsonView(['column_cards_order' => CardResponseModel::getList($orderColumnCardsRequest->cards)]);
    }

    /* Extra */

    public function weatherForecastAction(HttpRequest $request): ViewAbstract {
        $request->requireHttpMethod(HttpMethodsEnum::GET);
        UserAuth::requireAuthUser();

        $weather = WeatherForecast::latest('created_datetime')->first();

        return new JsonView($weather ? WeatherForecastResponseModel::getInfo($weather) : []);
    }
}
