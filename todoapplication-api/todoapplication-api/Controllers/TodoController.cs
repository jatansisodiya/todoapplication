using Microsoft.AspNetCore.Mvc;
using todoapplication_api.IRepository;
using todoapplication_api.Models;

namespace todoapplication_api.Controllers
{
    [Route("api/todos")]
    [ApiController]
    public class TodoController(ITodoRepository todoRepository) : ControllerBase
    {
        private readonly ITodoRepository _todoRepository = todoRepository;

        // GET: api/todos?userId={userId}
        [HttpGet]
        [ProducesResponseType(typeof(ApiResponse<List<TodoItem>>), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status400BadRequest)]
        public async Task<ActionResult<ApiResponse<List<TodoItem>>>> GetTodos(
            [FromQuery] int userId,
            CancellationToken cancellationToken)
        {
            var todos = await _todoRepository.GetAllTodosAsync(userId, cancellationToken);
            return Ok(ApiResponse<List<TodoItem>>.Ok(todos, "Todos retrieved successfully."));
        }

        // GET: api/todos/{id}?userId={userId}
        [HttpGet("{id:int}")]
        [ProducesResponseType(typeof(ApiResponse<TodoItem>), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status400BadRequest)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status404NotFound)]
        public async Task<ActionResult<ApiResponse<TodoItem>>> GetTodoById(
            int id,
            [FromQuery] int userId,
            CancellationToken cancellationToken)
        {
            var todo = await _todoRepository.GetTodoByIdAsync(id, userId, cancellationToken);
            if (todo is null)
            {
                return NotFound(ApiResponse<object>.Fail(
                    $"Todo with ID {id} was not found.",
                    StatusCodes.Status404NotFound));
            }

            return Ok(ApiResponse<TodoItem>.Ok(todo, "Todo retrieved successfully."));
        }

        // POST: api/todos
        [HttpPost]
        [ProducesResponseType(typeof(ApiResponse<TodoItem>), StatusCodes.Status201Created)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status400BadRequest)]
        public async Task<ActionResult<ApiResponse<TodoItem>>> CreateTodo(
            [FromBody] CreateTodoRequest request,
            CancellationToken cancellationToken)
        {
            var created = await _todoRepository.CreateTodoAsync(request, cancellationToken);
            var response = ApiResponse<TodoItem>.Ok(
                created,
                "Todo created successfully.",
                StatusCodes.Status201Created);

            return CreatedAtAction(
                nameof(GetTodoById),
                new { id = created.Id, userId = created.UserId },
                response);
        }

        // PUT: api/todos/{id}
        [HttpPut("{id:int}")]
        [ProducesResponseType(typeof(ApiResponse<TodoItem>), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status400BadRequest)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status404NotFound)]
        public async Task<ActionResult<ApiResponse<TodoItem>>> UpdateTodo(
            int id,
            [FromBody] UpdateTodoRequest request,
            CancellationToken cancellationToken)
        {
            var updated = await _todoRepository.UpdateTodoAsync(id, request, cancellationToken);
            if (updated is null)
            {
                return NotFound(ApiResponse<object>.Fail(
                    $"Todo with ID {id} was not found.",
                    StatusCodes.Status404NotFound));
            }

            return Ok(ApiResponse<TodoItem>.Ok(updated, "Todo updated successfully."));
        }

        // DELETE: api/todos/{id}?userId={userId}
        [HttpDelete("{id:int}")]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status400BadRequest)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status404NotFound)]
        public async Task<ActionResult<ApiResponse<object>>> DeleteTodo(
            int id,
            [FromQuery] int userId,
            CancellationToken cancellationToken)
        {
            bool deleted = await _todoRepository.DeleteTodoAsync(id, userId, cancellationToken);
            if (!deleted)
            {
                return NotFound(ApiResponse<object>.Fail(
                    $"Todo with ID {id} was not found.",
                    StatusCodes.Status404NotFound));
            }

            return Ok(ApiResponse<object>.Ok(new { id }, "Todo deleted successfully."));
        }
    }
}
